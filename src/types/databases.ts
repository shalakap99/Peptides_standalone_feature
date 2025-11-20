export interface PilotUserData {
  user_id: string;
  first_name: string;
  last_name: string;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  height_cm: number;
  weight_kg: number;
  bmi: number;
  consent_flag: boolean;
  created_at: string;
  updated_at: string;
}

export interface GenomicSummary {
  id: string;
  user_id: string;
  file_id: string;
  apoe4_present: number | null;
  mthfr_variant: number | null;
  polygenic_score_cvd: number | null;
  annotation_version: string | null;
  processed_at: string;
  created_at: string;
  updated_at: string;
}

export interface MedicationHistory {
  id: string;
  user_id: string;
  med_id: string;
  name: string;
  rxnorm_code: string | null;
  dose: string | null;
  frequency: string | null;
  start_date: string;
  end_date: string | null;
  source: 'user_upload' | 'EHR' | 'pharmacy';
  created_at: string;
  updated_at: string;
}

export interface MetabolomicsSummary {
  id: string;
  user_id: string;
  sample_id: string;
  metabolite_id: string;
  metabolite_name: string;
  concentration: number;
  unit: string;
  platform: string | null;
  batch_id: string | null;
  collected_at: string;
  created_at: string;
  updated_at: string;
}

export interface MicrobiomeSummary {
  id: string;
  user_id: string;
  sample_id: string;
  taxa_level: 'genus' | 'species' | 'phylum' | 'class' | 'order' | 'family';
  taxa_name: string;
  relative_abundance: number;
  collected_at: string;
  created_at: string;
  updated_at: string;
}

export interface StructuredLabResults {
  id: string;
  user_id: string;
  lab_result_id: string;
  loinc_code: string | null;
  test_name: string;
  value: number;
  unit: string;
  ref_low: number | null;
  ref_high: number | null;
  collected_at: string;
  provider: string | null;
  raw_uri: string | null;
  created_at: string;
  updated_at: string;
}

export interface SurveysAdherenceLogs {
  id: string;
  user_id: string;
  timestamp: string;
  survey_id: string;
  question_id: string;
  answer: string | null;
  linked_reco_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface WearableDailyAggregates {
  id: string;
  user_id: string;
  date: string;
  resting_hr: number | null;
  hrv_rmssd: number | null;
  steps: number | null;
  sleep_hours: number | null;
  sleep_efficiency: number | null;
  spo2_avg: number | null;
  created_at: string;
  updated_at: string;
}