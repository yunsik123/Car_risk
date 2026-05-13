import type { RiskLevel, RiskReport, RiskScores } from "./types";

const WEIGHTS = {
  image_manipulation: 0.2,
  damage_estimate_mismatch: 0.3,
  repair_cost_outlier: 0.2,
  graph_fraud: 0.15,
  claim_history: 0.1,
  file_validation: 0.05,
} as const;

export function computeFinalScore(scores: RiskScores): number {
  return (
    scores.image_manipulation * WEIGHTS.image_manipulation +
    scores.damage_estimate_mismatch * WEIGHTS.damage_estimate_mismatch +
    scores.repair_cost_outlier * WEIGHTS.repair_cost_outlier +
    scores.graph_fraud * WEIGHTS.graph_fraud +
    scores.claim_history * WEIGHTS.claim_history +
    scores.file_validation * WEIGHTS.file_validation
  );
}

export function toRiskLevel(score: number): RiskLevel {
  if (score < 0.4) return "low";
  if (score < 0.7) return "medium";
  return "high";
}

export function buildReport(
  scores: RiskScores,
  explanation: string,
  actions: string[],
): RiskReport {
  const finalScore = computeFinalScore(scores);
  const level = toRiskLevel(finalScore);
  const routing =
    level === "low"
      ? "fast_track"
      : level === "medium"
        ? "human_review"
        : "additional_review_required";
  return {
    claim_risk_score: Number(finalScore.toFixed(3)),
    risk_level: level,
    routing_decision: routing,
    required_actions: actions,
    scores,
    explanation,
  };
}

export const RISK_WEIGHTS = WEIGHTS;

export const RISK_LABELS: Record<keyof RiskScores, string> = {
  image_manipulation: "이미지 조작 위험",
  damage_estimate_mismatch: "사진-견적 불일치",
  repair_cost_outlier: "견적 금액 이상치",
  graph_fraud: "정비업체/네트워크 위험",
  claim_history: "청구 이력 위험",
  file_validation: "파일 검증 위험",
};

export const RISK_LEVEL_LABEL: Record<RiskLevel, string> = {
  low: "저위험",
  medium: "중위험",
  high: "고위험",
};

export const ROUTING_LABEL: Record<string, string> = {
  fast_track: "간편 처리",
  human_review: "담당자 검토",
  additional_review_required: "추가 자료 요청 + 현장 조사",
};
