import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { franc } from 'franc-min';
import {
  textHasMedicalKeywords,
  textHasUrgentKeywords,
} from './medical-constants';
import { MedassistOpenAiService } from './medassist-openai.service';
import type {
  DiseaseCandidate,
  ExtractSymptomsResult,
  PredictDiseasesResult,
  SymptomEntity,
  TopicGuardResult,
  TriageSeverity,
} from './medassist-types';

const ISO639_3_TO_1: Record<string, string> = {
  eng: 'en',
  vie: 'vi',
  fra: 'fr',
  deu: 'de',
  spa: 'es',
  jpn: 'ja',
  kor: 'ko',
  zho: 'zh',
  cmn: 'zh',
  rus: 'ru',
  por: 'pt',
  ita: 'it',
  nld: 'nl',
  pol: 'pl',
  tur: 'tr',
  ara: 'ar',
  hin: 'hi',
};

const TOPIC_GUARD_SYSTEM = `You are a topic guard for MedAssist AI, a medical chat assistant.
Decide if the user's message is about health/medicine.

MEDICAL topics (is_medical = true) include, but are not limited to:
- Symptoms of any kind: pain, ache, cough, fever, nausea, vomiting, diarrhea, rash, itching, swelling, dizziness, fatigue, insomnia, bleeding, etc.
- Vital signs and bodily measurements: BODY TEMPERATURE / FEVER (e.g. "my temperature is high", "I feel hot", "I'm running a fever"), blood pressure, heart rate, pulse, oxygen, weight changes.
- Diseases, infections, chronic conditions, injuries, allergies, allergic reactions.
- Mental health: anxiety, depression, stress, panic, sleep problems, eating disorders.
- Reproductive / women's health: pregnancy, menstrual cycle, contraception, fertility.
- Children's health, elderly care, post-operative recovery.
- Doctors, hospitals, clinics, departments/specialties, booking or rescheduling medical visits.
- Drugs, prescriptions, medications, dosage, side effects (in a medical context).
- Wellness or lifestyle questions tied to illness, recovery, or a medical condition.
- Any short follow-up that obviously continues a prior medical conversation (e.g. "still hurts", "it got worse", "I took the pill").

NON-MEDICAL topics (is_medical = false) include: weather forecasts and outdoor temperature, cooking recipes, travel planning, programming, legal/financial advice unrelated to health, entertainment, sports performance unrelated to injury, politics, and general chitchat with no health angle.

IMPORTANT DISAMBIGUATION:
- The word "temperature" is MEDICAL when it refers to the user's own body ("my temperature", "body temperature", "I feel hot/cold", "running a fever"). It is only non-medical when it clearly refers to the weather or an object ("temperature outside", "oven temperature").
- Imperfect grammar or short messages (e.g. "I feeling my body temperature is high now") must NOT cause a non-medical classification — judge by content, not by grammar.
- When in doubt, prefer is_medical = true. Rejecting a real symptom message is much worse than accepting a borderline one.

Respond with ONLY valid JSON (no markdown):
{"is_medical": true or false, "rejection_message": null or string}
If is_medical is false, set rejection_message to a short polite refusal in the SAME language as the user's message. Suggested meaning: you only help with health and medical topics; offer to discuss symptoms or booking. Do not give technical explanations.
If is_medical is true, set rejection_message to null.
`;

const EXTRACT_SYMPTOMS_SYSTEM = `You extract structured symptom information from the user's message for a medical triage chatbot.
Respond with ONLY valid JSON:
{
  "symptoms": [
    {
      "body_part": string or null,
      "quality": string or null,
      "duration": string or null,
      "severity_notes": string or null
    }
  ],
  "needs_more_info": boolean,
  "clarifying_question_suggestion": string or null
}
If critical fields are missing for triage, set needs_more_info true and provide one short clarifying_question_suggestion in the user's language.
Merge with prior_symptoms when provided (do not drop already known facts).`;

const PREDICT_DISEASES_SYSTEM = `You assist with preliminary information only — NOT a diagnosis (reference-only).
Given structured symptoms, respond with ONLY valid JSON:
{
  "diseases": [ {"name": string, "confidence": number between 0 and 1} ],
  "severity": "URGENT" | "MODERATE" | "MILD",
  "insufficient_information": boolean
}
Return 3–5 candidate conditions when possible. Use conservative confidence scores.
If you cannot justify any condition at >= 0.6 confidence, set insufficient_information to true and use an empty diseases array.
Choose severity from overall presentation; life-threatening possibilities should be URGENT.`;

@Injectable()
export class MedassistUcService {
  private readonly logger = new Logger(MedassistUcService.name);

  constructor(
    private readonly openAi: MedassistOpenAiService,
    private readonly config: ConfigService,
  ) {}

  detectLanguageCode(text: string): string {
    const sample = text.trim();
    if (sample.length < 3) {
      return 'en';
    }
    const code = franc(sample);
    if (code === 'und') {
      return 'en';
    }
    return ISO639_3_TO_1[code] ?? 'en';
  }

  private async chatJson(
    system: string,
    userPayload: Record<string, unknown>,
  ): Promise<Record<string, unknown>> {
    const client = this.openAi.getClient();
    const deployment = this.openAi.getDeployment();
    const text = JSON.stringify(userPayload);
    const resp = await client.chat.completions.create({
      model: deployment,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: text },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.2,
    });
    const raw = resp.choices[0]?.message?.content?.trim() ?? '';
    try {
      return JSON.parse(raw) as Record<string, unknown>;
    } catch {
      this.logger.warn(`Invalid JSON from model: ${raw.slice(0, 200)}`);
      throw new Error('Model returned invalid JSON');
    }
  }

  async runTopicGuard(message: string): Promise<TopicGuardResult> {
    if (textHasMedicalKeywords(message)) {
      return { is_medical: true, rejection_message: null };
    }
    const data = await this.chatJson(TOPIC_GUARD_SYSTEM, { message });
    const rawFlag = data['is_medical'];
    let isMedical = rawFlag !== false;
    if (typeof rawFlag === 'string') {
      isMedical = rawFlag.trim().toLowerCase() !== 'false';
    }
    let rejection = data['rejection_message'];
    if (!isMedical && (rejection === null || rejection === undefined)) {
      rejection =
        'Sorry, I can only help with health and medical topics. Would you like to describe symptoms or book a visit?';
    }
    return {
      is_medical: isMedical,
      rejection_message: isMedical ? null : String(rejection),
    };
  }

  private symptomToDict(s: SymptomEntity): Record<string, unknown> {
    return {
      body_part: s.body_part,
      quality: s.quality,
      duration: s.duration,
      severity_notes: s.severity_notes,
    };
  }

  async runExtractSymptoms(
    message: string,
    prior: SymptomEntity[] | null,
  ): Promise<ExtractSymptomsResult> {
    const payload: Record<string, unknown> = { message };
    if (prior?.length) {
      payload['prior_symptoms'] = prior.map((s) => this.symptomToDict(s));
    }
    const data = await this.chatJson(EXTRACT_SYMPTOMS_SYSTEM, payload);
    const rawList = (data['symptoms'] as unknown[]) ?? [];
    const symptoms: SymptomEntity[] = [];
    for (const item of rawList) {
      if (!item || typeof item !== 'object') {
        continue;
      }
      const o = item as Record<string, unknown>;
      symptoms.push({
        body_part: o['body_part'] != null ? String(o['body_part']) : null,
        quality: o['quality'] != null ? String(o['quality']) : null,
        duration: o['duration'] != null ? String(o['duration']) : null,
        severity_notes:
          o['severity_notes'] != null ? String(o['severity_notes']) : null,
      });
    }
    return {
      symptoms,
      needs_more_info: Boolean(data['needs_more_info']),
      clarifying_question_suggestion:
        data['clarifying_question_suggestion'] != null
          ? String(data['clarifying_question_suggestion'])
          : null,
    };
  }

  private combinedSymptomText(
    symptoms: SymptomEntity[],
    freeText: string | null,
  ): string {
    const parts: string[] = [];
    if (freeText) {
      parts.push(freeText);
    }
    for (const s of symptoms) {
      for (const x of [s.body_part, s.quality, s.duration, s.severity_notes]) {
        if (x) {
          parts.push(x);
        }
      }
    }
    return parts.join(' ');
  }

  async runPredictDiseases(
    symptoms: SymptomEntity[],
    freeTextSummary: string | null,
  ): Promise<PredictDiseasesResult> {
    const disclaimer =
      this.config.get<string>('MEDICAL_DISCLAIMER')?.trim() ||
      'This information is for reference only and does not replace a professional medical diagnosis. Always consult a qualified healthcare provider.';
    const combined = this.combinedSymptomText(symptoms, freeTextSummary);
    const payload: Record<string, unknown> = {
      symptoms: symptoms.map((s) => this.symptomToDict(s)),
      free_text_summary: freeTextSummary,
    };
    const data = await this.chatJson(PREDICT_DISEASES_SYSTEM, payload);
    const rawDiseases = (data['diseases'] as unknown[]) ?? [];
    const candidates: DiseaseCandidate[] = [];
    for (const item of rawDiseases) {
      if (!item || typeof item !== 'object') {
        continue;
      }
      const o = item as Record<string, unknown>;
      const name = String(o['name'] ?? '').trim();
      const conf = Number(o['confidence'] ?? 0);
      if (name) {
        candidates.push({ name, confidence: conf });
      }
    }
    const filtered = candidates
      .filter((c) => c.confidence >= 0.6)
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
    const insufficient = filtered.length === 0;
    let sevRaw = String(data['severity'] ?? 'MODERATE').toUpperCase();
    if (!['URGENT', 'MODERATE', 'MILD'].includes(sevRaw)) {
      sevRaw = 'MODERATE';
    }
    let severity = sevRaw as TriageSeverity;
    if (textHasUrgentKeywords(combined)) {
      severity = 'URGENT';
    }
    return {
      diseases: insufficient ? [] : filtered,
      severity,
      disclaimer,
      insufficient_information: insufficient,
    };
  }
}
