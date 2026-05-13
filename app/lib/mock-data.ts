import type { ClaimRecord } from "./types";
import { buildReport } from "./risk-engine";

// 데모 시나리오 3종. 로컬 모델 연결 전까지 이 데이터를 사용.
// 시나리오 A: 정상 / B: 과다견적 의심 / C: 이미지 조작 의심

const SCENARIO_A: ClaimRecord = {
  basic: {
    claim_id: "CLM-2026-000101",
    user_name: "김민수",
    vehicle_number: "12가3456",
    vehicle_model: "현대 쏘나타 (DN8)",
    accident_datetime: "2026-05-10T08:42:00",
    accident_location: "서울 강남구 테헤란로 152",
    accident_type: "parking",
    repair_shop_name: "동성정비공업사",
    submitted_at: "2026-05-10T11:05:00",
  },
  images: [
    { filename: "front.jpg", type: "front", placeholder_color: "#cbd5e1" },
    { filename: "rear.jpg", type: "rear", placeholder_color: "#94a3b8" },
    { filename: "left.jpg", type: "left", placeholder_color: "#cbd5e1" },
    { filename: "right.jpg", type: "right", placeholder_color: "#cbd5e1" },
    {
      filename: "closeup_rear.jpg",
      type: "closeup",
      placeholder_color: "#64748b",
    },
    { filename: "plate.jpg", type: "plate", placeholder_color: "#94a3b8" },
  ],
  file_validation: {
    file_validation_score: 0.08,
    missing_required_images: [],
    exif_available: true,
    metadata_warning: false,
    duplicate_file_detected: false,
    image_quality_score: 0.92,
    notes: ["필수 사진 모두 포함", "EXIF 시각이 사고 시각과 일치"],
  },
  vision: {
    detected_damage_parts: [
      {
        part: "rear_bumper",
        damage_type: "scratch",
        severity: "minor",
        damage_area_ratio: 0.08,
        replacement_probability: 0.05,
        repair_probability: 0.82,
        confidence: 0.91,
      },
    ],
    overall_severity: "minor",
  },
  forensics: {
    image_manipulation_score: 0.12,
    exif_risk: 0.1,
    compression_anomaly_score: 0.08,
    noise_inconsistency_score: 0.11,
    inpainting_probability: 0.05,
    noiseprint_anomaly_score: 0.09,
    duplicate_similarity_score: 0.04,
    overall_warning: false,
    per_image: [
      {
        filename: "closeup_rear.jpg",
        manipulation_score: 0.14,
        flags: [],
      },
    ],
  },
  ocr: {
    repair_shop_name: "동성정비공업사",
    issue_date: "2026-05-10",
    vehicle_number: "12가3456",
    repair_items: [
      {
        part_name: "rear_bumper",
        repair_method: "painting",
        part_cost: 0,
        labor_cost: 80000,
        painting_cost: 220000,
      },
    ],
    total_cost: 300000,
    uncertain_fields: [],
  },
  estimate_validation: {
    damage_estimate_mismatch_score: 0.11,
    part_consistency: true,
    severity_cost_consistency: true,
    outlier_cost_score: 0.09,
    suspicious_items: [],
  },
  graph: {
    graph_fraud_risk_score: 0.18,
    repair_shop_risk_score: 0.21,
    claimant_history_score: 0.05,
    part_replacement_pattern_score: 0.12,
    network_warning: false,
    notes: ["청구자 최근 3년 무사고", "정비업체 평균 견적 정상 범위"],
  },
  report: buildReport(
    {
      image_manipulation: 0.12,
      damage_estimate_mismatch: 0.11,
      repair_cost_outlier: 0.09,
      graph_fraud: 0.18,
      claim_history: 0.05,
      file_validation: 0.08,
    },
    "후면 범퍼 경미 스크래치에 대한 도색 수리 청구로, 사진·견적·이력 모두 정상 범위입니다. 자동 간편 처리 권장.",
    ["자동 간편 처리"],
  ),
};

const SCENARIO_B: ClaimRecord = {
  basic: {
    claim_id: "CLM-2026-000102",
    user_name: "박지훈",
    vehicle_number: "34나5678",
    vehicle_model: "기아 K5 (3세대)",
    accident_datetime: "2026-05-08T19:15:00",
    accident_location: "경기 성남시 분당구 정자일로 95",
    accident_type: "rear_collision",
    repair_shop_name: "스피드오토서비스",
    submitted_at: "2026-05-09T10:22:00",
  },
  images: [
    { filename: "front.jpg", type: "front", placeholder_color: "#cbd5e1" },
    { filename: "rear.jpg", type: "rear", placeholder_color: "#475569" },
    { filename: "left.jpg", type: "left", placeholder_color: "#cbd5e1" },
    { filename: "right.jpg", type: "right", placeholder_color: "#cbd5e1" },
    {
      filename: "closeup_rear.jpg",
      type: "closeup",
      placeholder_color: "#334155",
    },
    { filename: "plate.jpg", type: "plate", placeholder_color: "#94a3b8" },
  ],
  file_validation: {
    file_validation_score: 0.18,
    missing_required_images: [],
    exif_available: true,
    metadata_warning: false,
    duplicate_file_detected: false,
    image_quality_score: 0.88,
    notes: ["필수 사진 모두 포함"],
  },
  vision: {
    detected_damage_parts: [
      {
        part: "rear_bumper",
        damage_type: "scratch_and_minor_dent",
        severity: "minor",
        damage_area_ratio: 0.14,
        replacement_probability: 0.18,
        repair_probability: 0.74,
        confidence: 0.87,
      },
    ],
    overall_severity: "minor",
  },
  forensics: {
    image_manipulation_score: 0.21,
    exif_risk: 0.18,
    compression_anomaly_score: 0.22,
    noise_inconsistency_score: 0.19,
    inpainting_probability: 0.12,
    noiseprint_anomaly_score: 0.17,
    duplicate_similarity_score: 0.08,
    overall_warning: false,
    per_image: [],
  },
  ocr: {
    repair_shop_name: "스피드오토서비스",
    issue_date: "2026-05-09",
    vehicle_number: "34나5678",
    repair_items: [
      {
        part_name: "rear_bumper",
        repair_method: "replacement",
        part_cost: 480000,
        labor_cost: 180000,
        painting_cost: 260000,
      },
      {
        part_name: "rear_parking_sensor",
        repair_method: "replacement",
        part_cost: 220000,
        labor_cost: 90000,
        painting_cost: 0,
      },
      {
        part_name: "trunk_lid",
        repair_method: "repair",
        part_cost: 0,
        labor_cost: 180000,
        painting_cost: 150000,
      },
    ],
    total_cost: 1560000,
    uncertain_fields: [],
  },
  estimate_validation: {
    damage_estimate_mismatch_score: 0.81,
    part_consistency: false,
    severity_cost_consistency: false,
    outlier_cost_score: 0.77,
    suspicious_items: [
      {
        item: "rear_parking_sensor 교체",
        reason: "제출된 사진에서 후방 센서 손상이 확인되지 않음",
      },
      {
        item: "rear_bumper 교체",
        reason: "사진상 손상은 경미 스크래치로 분류, 도색·판금 수준이 적정",
      },
      {
        item: "trunk_lid 수리",
        reason: "트렁크 부위에서 손상 흔적 미확인",
      },
    ],
  },
  graph: {
    graph_fraud_risk_score: 0.64,
    repair_shop_risk_score: 0.71,
    claimant_history_score: 0.42,
    part_replacement_pattern_score: 0.69,
    network_warning: true,
    notes: [
      "정비업체 ‘스피드오토서비스’의 최근 6개월 범퍼 교체 청구 비율이 동종 업체 대비 상위 8%",
      "동일 차종·유사 사고 평균 견적 대비 +62%",
      "청구자 최근 18개월 내 동일 부위 청구 1건 존재",
    ],
  },
  report: buildReport(
    {
      image_manipulation: 0.21,
      damage_estimate_mismatch: 0.81,
      repair_cost_outlier: 0.77,
      graph_fraud: 0.64,
      claim_history: 0.42,
      file_validation: 0.18,
    },
    "사진상 손상은 경미하나 견적서에는 범퍼·센서·트렁크 교체가 포함되어 있습니다. 시각적 근거가 부족한 항목이 다수 있고, 정비업체의 반복 청구 패턴이 평균을 상회합니다. 추가 사진 요청 및 담당자 검토를 권장합니다.",
    [
      "후방 센서 부위 근접 사진 추가 요청",
      "정비업체 세부 견적 내역 확인",
      "담당 심사자 수동 검토",
    ],
  ),
};

const SCENARIO_C: ClaimRecord = {
  basic: {
    claim_id: "CLM-2026-000103",
    user_name: "이서연",
    vehicle_number: "78다9012",
    vehicle_model: "BMW 3시리즈 (G20)",
    accident_datetime: "2026-05-06T22:30:00",
    accident_location: "부산 해운대구 우동 1413",
    accident_type: "side_collision",
    repair_shop_name: "프리미엄오토케어",
    submitted_at: "2026-05-07T09:48:00",
  },
  images: [
    { filename: "front.jpg", type: "front", placeholder_color: "#cbd5e1" },
    { filename: "rear.jpg", type: "rear", placeholder_color: "#cbd5e1" },
    { filename: "left.jpg", type: "left", placeholder_color: "#1e293b" },
    { filename: "right.jpg", type: "right", placeholder_color: "#cbd5e1" },
    {
      filename: "closeup_left.jpg",
      type: "closeup",
      placeholder_color: "#0f172a",
    },
  ],
  file_validation: {
    file_validation_score: 0.62,
    missing_required_images: ["plate"],
    exif_available: false,
    metadata_warning: true,
    duplicate_file_detected: false,
    image_quality_score: 0.71,
    notes: [
      "번호판 사진 누락",
      "근접 사진 2장에서 EXIF 시각 정보 누락",
      "편집 소프트웨어 흔적(`Adobe Photoshop` 키워드) 탐지",
    ],
  },
  vision: {
    detected_damage_parts: [
      {
        part: "left_fender",
        damage_type: "dent",
        severity: "moderate",
        damage_area_ratio: 0.21,
        replacement_probability: 0.42,
        repair_probability: 0.55,
        confidence: 0.78,
      },
      {
        part: "left_door",
        damage_type: "crack",
        severity: "severe",
        damage_area_ratio: 0.18,
        replacement_probability: 0.68,
        repair_probability: 0.28,
        confidence: 0.62,
      },
    ],
    overall_severity: "moderate",
  },
  forensics: {
    image_manipulation_score: 0.84,
    exif_risk: 0.78,
    compression_anomaly_score: 0.81,
    noise_inconsistency_score: 0.86,
    inpainting_probability: 0.72,
    noiseprint_anomaly_score: 0.88,
    duplicate_similarity_score: 0.41,
    overall_warning: true,
    per_image: [
      {
        filename: "closeup_left.jpg",
        manipulation_score: 0.91,
        flags: [
          "Noiseprint 잔차 맵 이상치 (좌측 도어 영역)",
          "주변 영역과 노이즈 패턴 불일치",
          "EXIF 시각 정보 누락",
        ],
      },
      {
        filename: "left.jpg",
        manipulation_score: 0.77,
        flags: [
          "ELA 응답값이 좌측 펜더 영역에서 비정상적으로 높음",
          "재압축 흔적 다중 탐지",
        ],
      },
    ],
  },
  ocr: {
    repair_shop_name: "프리미엄오토케어",
    issue_date: "2026-05-07",
    vehicle_number: "78다9012",
    repair_items: [
      {
        part_name: "left_door",
        repair_method: "replacement",
        part_cost: 1850000,
        labor_cost: 320000,
        painting_cost: 480000,
      },
      {
        part_name: "left_fender",
        repair_method: "replacement",
        part_cost: 920000,
        labor_cost: 240000,
        painting_cost: 380000,
      },
    ],
    total_cost: 4190000,
    uncertain_fields: ["부품 일련번호"],
  },
  estimate_validation: {
    damage_estimate_mismatch_score: 0.58,
    part_consistency: true,
    severity_cost_consistency: false,
    outlier_cost_score: 0.66,
    suspicious_items: [
      {
        item: "left_fender 교체",
        reason: "사진 분석상 판금 수리로 충분한 손상 수준",
      },
    ],
  },
  graph: {
    graph_fraud_risk_score: 0.59,
    repair_shop_risk_score: 0.63,
    claimant_history_score: 0.48,
    part_replacement_pattern_score: 0.61,
    network_warning: true,
    notes: [
      "정비업체와 청구자가 최근 24개월 내 4건 연결됨",
      "고가 외산차 부품 교체 청구가 동일 정비업체에서 반복",
    ],
  },
  report: buildReport(
    {
      image_manipulation: 0.84,
      damage_estimate_mismatch: 0.58,
      repair_cost_outlier: 0.66,
      graph_fraud: 0.59,
      claim_history: 0.48,
      file_validation: 0.62,
    },
    "Noiseprint 분석 결과 좌측 도어 영역에서 노이즈 잔차 이상 신호가 강하게 검출되었고, EXIF 시각 정보 누락 및 편집 소프트웨어 흔적이 함께 확인됩니다. 동일 정비업체와 청구자의 반복 연결도 관찰됩니다. 현장 조사와 원본 사진(미편집) 재제출이 필요합니다.",
    [
      "원본(미편집) 사진 재제출 요청",
      "현장 조사 배정",
      "정비업체-청구자 연계 이력 정밀 분석",
      "특수조사팀 인계 검토",
    ],
  ),
};

export const DEMO_CLAIMS: ClaimRecord[] = [SCENARIO_A, SCENARIO_B, SCENARIO_C];

export function getClaim(id: string): ClaimRecord | undefined {
  return DEMO_CLAIMS.find((c) => c.basic.claim_id === id);
}

export const ACCIDENT_TYPE_LABEL: Record<string, string> = {
  rear_collision: "후방 추돌",
  front_collision: "전방 추돌",
  side_collision: "측면 충돌",
  single_vehicle: "단독 사고",
  parking: "주차 중 사고",
  other: "기타",
};

export const IMAGE_TYPE_LABEL: Record<string, string> = {
  front: "전면",
  rear: "후면",
  left: "좌측",
  right: "우측",
  closeup: "손상 부위 근접",
  plate: "번호판",
  blackbox: "블랙박스",
};

export const REPAIR_METHOD_LABEL: Record<string, string> = {
  replacement: "교체",
  repair: "판금/수리",
  painting: "도색",
  labor: "공임",
};
