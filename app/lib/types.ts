export type RiskLevel = "low" | "medium" | "high";

export type AccidentType =
  | "rear_collision"
  | "front_collision"
  | "side_collision"
  | "single_vehicle"
  | "parking"
  | "other";

export interface ClaimBasic {
  claim_id: string;
  user_name: string;
  vehicle_number: string;
  vehicle_model: string;
  accident_datetime: string;
  accident_location: string;
  accident_type: AccidentType;
  repair_shop_name: string;
  submitted_at: string;
}

export interface FileValidationResult {
  file_validation_score: number;
  missing_required_images: string[];
  exif_available: boolean;
  metadata_warning: boolean;
  duplicate_file_detected: boolean;
  image_quality_score: number;
  notes: string[];
}

export interface DamageDetection {
  part: string;
  damage_type: string;
  severity: "minor" | "moderate" | "severe";
  damage_area_ratio: number;
  replacement_probability: number;
  repair_probability: number;
  confidence: number;
}

export interface VisionResult {
  detected_damage_parts: DamageDetection[];
  overall_severity: "minor" | "moderate" | "severe";
}

export interface ForensicsResult {
  image_manipulation_score: number;
  exif_risk: number;
  compression_anomaly_score: number;
  noise_inconsistency_score: number;
  inpainting_probability: number;
  noiseprint_anomaly_score: number;
  duplicate_similarity_score: number;
  overall_warning: boolean;
  per_image: Array<{
    filename: string;
    manipulation_score: number;
    flags: string[];
  }>;
}

export interface RepairItem {
  part_name: string;
  repair_method: "replacement" | "repair" | "painting" | "labor";
  part_cost: number;
  labor_cost: number;
  painting_cost: number;
}

export interface OCRResult {
  repair_shop_name: string;
  issue_date: string;
  vehicle_number: string;
  repair_items: RepairItem[];
  total_cost: number;
  uncertain_fields: string[];
}

export interface EstimateValidation {
  damage_estimate_mismatch_score: number;
  part_consistency: boolean;
  severity_cost_consistency: boolean;
  outlier_cost_score: number;
  suspicious_items: Array<{ item: string; reason: string }>;
}

export interface GraphRisk {
  graph_fraud_risk_score: number;
  repair_shop_risk_score: number;
  claimant_history_score: number;
  part_replacement_pattern_score: number;
  network_warning: boolean;
  notes: string[];
}

export interface RiskScores {
  image_manipulation: number;
  damage_estimate_mismatch: number;
  repair_cost_outlier: number;
  graph_fraud: number;
  claim_history: number;
  file_validation: number;
}

export interface RiskReport {
  claim_risk_score: number;
  risk_level: RiskLevel;
  routing_decision: string;
  required_actions: string[];
  scores: RiskScores;
  explanation: string;
}

export interface ClaimRecord {
  basic: ClaimBasic;
  images: Array<{
    filename: string;
    type:
      | "front"
      | "rear"
      | "left"
      | "right"
      | "closeup"
      | "plate"
      | "blackbox";
    placeholder_color: string;
  }>;
  file_validation: FileValidationResult;
  vision: VisionResult;
  forensics: ForensicsResult;
  ocr: OCRResult;
  estimate_validation: EstimateValidation;
  graph: GraphRisk;
  report: RiskReport;
}
