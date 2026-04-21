import { Injectable, Logger } from '@nestjs/common';
import type { RecommendationDepartmentBlock } from './repositories/medassist-clinical.repository';
import { MedassistClinicalRepository } from './repositories/medassist-clinical.repository';
import { MedAssistSessionStateService } from './medassist-session-state.service';
import { MedassistUcService } from './medassist-uc.service';
import type { SymptomEntity } from './medassist-types';
import { SessionLanguageService } from './session-language.service';

function formatRecommendationBlocks(blocks: RecommendationDepartmentBlock[]): string {
  const lines: string[] = [];
  for (const b of blocks) {
    lines.push(`- ${b.department.name}`);
    if (b.matched_diseases.length) {
      lines.push(
        `  Matched diseases (catalog): ${b.matched_diseases.join(', ')}`,
      );
    }
    for (const doc of b.doctors) {
      const spec = doc.specialty || '—';
      lines.push(`  · ${doc.full_name} (${spec}) — ${doc.email}`);
    }
  }
  return lines.join('\n');
}

@Injectable()
export class MedassistTurnService {
  private readonly logger = new Logger(MedassistTurnService.name);

  constructor(
    private readonly uc: MedassistUcService,
    private readonly clinical: MedassistClinicalRepository,
    private readonly medassistState: MedAssistSessionStateService,
    private readonly sessionLang: SessionLanguageService,
  ) {}

  async runMedassistPreprocess(
    sessionId: string,
    userMessage: string,
  ): Promise<{ rejection: string | null; augmentation: string }> {
    const tg = await this.uc.runTopicGuard(userMessage);
    if (!tg.is_medical) {
      return {
        rejection:
          tg.rejection_message ??
          'Sorry, I can only help with health and medical topics. Would you like to describe symptoms or book a visit?',
        augmentation: '',
      };
    }

    const lang = this.uc.detectLanguageCode(userMessage);
    this.sessionLang.set(sessionId, lang);

    const state = this.medassistState.getState(sessionId);
    let prior: SymptomEntity[] | null =
      state.symptoms.length > 0 ? [...state.symptoms] : null;

    const parts: string[] = [
      'You are MedAssist AI. Use the INTERNAL context below to respond in the user\'s language. ' +
        'Do not present a formal diagnosis; remind the user that information is reference-only.',
      `Detected language (ISO 639-1): ${lang}`,
    ];

    let ex: Awaited<ReturnType<MedassistUcService['runExtractSymptoms']>> | null =
      null;
    try {
      ex = await this.uc.runExtractSymptoms(userMessage, prior);
      state.symptoms = ex.symptoms;
    } catch (err) {
      this.logger.warn(
        `MedAssist extract-symptoms failed: ${err instanceof Error ? err.message : err}`,
      );
    }

    if (ex?.symptoms?.length) {
      parts.push(
        `Structured symptoms (JSON): ${JSON.stringify(ex.symptoms)}`,
      );
    }

    if (ex?.symptoms?.length) {
      try {
        const pred = await this.uc.runPredictDiseases(
          ex.symptoms,
          userMessage,
        );
        state.diseases = pred.diseases.map((d) => ({
          name: d.name,
          confidence: d.confidence,
        }));
        state.severity = pred.severity;
        state.disclaimer = pred.disclaimer;
        parts.push(`Triage severity: ${pred.severity}`);
        parts.push(
          `Predicted conditions (reference only, confidence ≥ 0.6): ${JSON.stringify(state.diseases)}`,
        );
        parts.push(`Mandatory disclaimer to respect: ${pred.disclaimer}`);

        if (pred.diseases.length && this.clinical.databaseFileExists()) {
          const names = pred.diseases.map((d) => d.name);
          const [blocks] = await this.clinical.recommendDepartmentsAndDoctors(
            names,
          );
          state.recommendationSummary = blocks.length
            ? formatRecommendationBlocks(blocks)
            : null;
          if (state.recommendationSummary) {
            parts.push(
              `Hospital catalog — suggested departments & doctors:\n${state.recommendationSummary}`,
            );
          }
        } else if (pred.diseases.length && !this.clinical.databaseFileExists()) {
          parts.push(
            '(No SQLite catalog available on server — skip department/doctor mapping.)',
          );
        }
      } catch (err) {
        this.logger.warn(
          `MedAssist predict-diseases or recommendations failed: ${err instanceof Error ? err.message : err}`,
        );
      }
    }

    return { rejection: null, augmentation: parts.join('\n\n') };
  }
}
