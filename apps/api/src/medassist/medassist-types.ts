export interface SymptomEntity {
  body_part: string | null;
  quality: string | null;
  duration: string | null;
  severity_notes: string | null;
}

export interface TopicGuardResult {
  is_medical: boolean;
  rejection_message: string | null;
}

export interface ExtractSymptomsResult {
  symptoms: SymptomEntity[];
  needs_more_info: boolean;
  clarifying_question_suggestion: string | null;
}

export interface DiseaseCandidate {
  name: string;
  confidence: number;
}

export type TriageSeverity = 'URGENT' | 'MODERATE' | 'MILD';

export interface PredictDiseasesResult {
  diseases: DiseaseCandidate[];
  severity: TriageSeverity;
  disclaimer: string;
  insufficient_information: boolean;
}
