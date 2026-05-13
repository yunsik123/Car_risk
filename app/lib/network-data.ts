// 네트워크 사기 감지 데모 데이터
// 청구자(Claimant) - 정비업체(Shop) - 부품(Part) 노드와 청구(Claim) 엣지로 구성
// 의심 클러스터는 cluster 필드로 표시. 위치는 사전 계산(원형 + 클러스터 조정).

export type NodeKind = "claimant" | "shop" | "part";

export interface GraphNode {
  id: string;
  label: string;
  kind: NodeKind;
  x: number; // 0..100 (viewBox 100x100 기준)
  y: number;
  risk: number; // 0..1
  cluster?: "C1" | "C2" | null;
  meta?: string;
}

export interface GraphEdge {
  from: string;
  to: string;
  weight: number; // 청구 횟수 또는 비용비중
  suspicious?: boolean;
}

export interface FraudCluster {
  id: "C1" | "C2";
  label: string;
  risk: number;
  members: string[];
  reasons: string[];
  summary: string;
}

export interface NetworkData {
  nodes: GraphNode[];
  edges: GraphEdge[];
  clusters: FraudCluster[];
  metrics: {
    total_claims: number;
    suspicious_edges: number;
    avg_shop_cost_ratio: number;
    repeat_claimant_count: number;
    high_risk_node_count: number;
  };
}

// 시연용 그래프
// - 정상 영역: 청구자 3명 ↔ 정비업체 1곳 (분산)
// - 의심 클러스터 C1: 정비업체 1곳 + 청구자 3명 + 고가 부품 반복 청구
// - 의심 클러스터 C2: 정비업체 1곳 + 청구자 2명 + 동일 부품 반복 + 청구자 간 연결

export const NETWORK: NetworkData = {
  nodes: [
    // 정비업체
    {
      id: "shop_a",
      label: "동성정비공업사",
      kind: "shop",
      x: 25,
      y: 30,
      risk: 0.18,
      cluster: null,
      meta: "동종 대비 견적 0.98×",
    },
    {
      id: "shop_b",
      label: "스피드오토서비스",
      kind: "shop",
      x: 60,
      y: 28,
      risk: 0.71,
      cluster: "C1",
      meta: "범퍼 교체 비율 상위 8%",
    },
    {
      id: "shop_c",
      label: "프리미엄오토케어",
      kind: "shop",
      x: 78,
      y: 64,
      risk: 0.63,
      cluster: "C2",
      meta: "외산차 부품 교체 반복",
    },

    // 청구자 - 정상
    {
      id: "user_1",
      label: "김민수",
      kind: "claimant",
      x: 12,
      y: 50,
      risk: 0.05,
    },
    {
      id: "user_2",
      label: "정유진",
      kind: "claimant",
      x: 30,
      y: 62,
      risk: 0.08,
    },
    {
      id: "user_3",
      label: "최지우",
      kind: "claimant",
      x: 18,
      y: 18,
      risk: 0.11,
    },

    // 청구자 - 클러스터 C1 (스피드오토서비스 주변)
    {
      id: "user_4",
      label: "박지훈",
      kind: "claimant",
      x: 50,
      y: 14,
      risk: 0.42,
      cluster: "C1",
    },
    {
      id: "user_5",
      label: "강수아",
      kind: "claimant",
      x: 70,
      y: 12,
      risk: 0.55,
      cluster: "C1",
    },
    {
      id: "user_6",
      label: "오태형",
      kind: "claimant",
      x: 64,
      y: 42,
      risk: 0.48,
      cluster: "C1",
    },

    // 청구자 - 클러스터 C2 (프리미엄오토케어 주변)
    {
      id: "user_7",
      label: "이서연",
      kind: "claimant",
      x: 92,
      y: 50,
      risk: 0.48,
      cluster: "C2",
    },
    {
      id: "user_8",
      label: "윤하늘",
      kind: "claimant",
      x: 90,
      y: 78,
      risk: 0.51,
      cluster: "C2",
    },

    // 부품
    {
      id: "part_bumper",
      label: "후방 범퍼",
      kind: "part",
      x: 45,
      y: 48,
      risk: 0.62,
      cluster: "C1",
    },
    {
      id: "part_sensor",
      label: "주차 센서",
      kind: "part",
      x: 56,
      y: 60,
      risk: 0.68,
      cluster: "C1",
    },
    {
      id: "part_door",
      label: "좌측 도어",
      kind: "part",
      x: 68,
      y: 80,
      risk: 0.59,
      cluster: "C2",
    },
    {
      id: "part_fender",
      label: "좌측 펜더",
      kind: "part",
      x: 82,
      y: 88,
      risk: 0.61,
      cluster: "C2",
    },
  ],

  edges: [
    // 정상 영역
    { from: "user_1", to: "shop_a", weight: 1 },
    { from: "user_2", to: "shop_a", weight: 1 },
    { from: "user_3", to: "shop_a", weight: 1 },

    // 클러스터 C1: 청구자 3명 → 스피드오토서비스, 부품(범퍼+센서) 반복
    { from: "user_4", to: "shop_b", weight: 2, suspicious: true },
    { from: "user_5", to: "shop_b", weight: 2, suspicious: true },
    { from: "user_6", to: "shop_b", weight: 1, suspicious: true },
    { from: "shop_b", to: "part_bumper", weight: 5, suspicious: true },
    { from: "shop_b", to: "part_sensor", weight: 4, suspicious: true },
    // 청구자 간 연결 (동일 사고 신고 또는 동일 주소 연관)
    { from: "user_4", to: "user_5", weight: 1, suspicious: true },

    // 클러스터 C2: 청구자 2명 ↔ 프리미엄오토케어, 외산차 부품 교체 반복
    { from: "user_7", to: "shop_c", weight: 2, suspicious: true },
    { from: "user_8", to: "shop_c", weight: 2, suspicious: true },
    { from: "shop_c", to: "part_door", weight: 3, suspicious: true },
    { from: "shop_c", to: "part_fender", weight: 3, suspicious: true },
    { from: "user_7", to: "user_8", weight: 1, suspicious: true },
  ],

  clusters: [
    {
      id: "C1",
      label: "스피드오토서비스 반복 교체 클러스터",
      risk: 0.71,
      members: [
        "shop_b",
        "user_4",
        "user_5",
        "user_6",
        "part_bumper",
        "part_sensor",
      ],
      reasons: [
        "동일 정비업체에서 3명의 청구자가 6개월 내 반복 청구",
        "후방 범퍼·주차 센서 교체 청구 비율이 동종 평균의 +180%",
        "청구자 user_4 와 user_5 가 동일 사고로 추정되는 접수 흔적",
        "동일 차종·유사 사고 평균 견적 대비 청구금액 +62%",
      ],
      summary:
        "정비업체-청구자 공모형 과다 청구 의심. 클러스터 내부 청구 모두 담당자 검토 권장.",
    },
    {
      id: "C2",
      label: "프리미엄오토케어 고가 외산차 부품 클러스터",
      risk: 0.63,
      members: ["shop_c", "user_7", "user_8", "part_door", "part_fender"],
      reasons: [
        "외산차(BMW/Audi 등) 좌측 도어·펜더 교체 청구가 단기간에 집중",
        "청구자 user_7 의 사고사진에서 Noiseprint 이상치(0.88) 동시 검출",
        "두 청구자가 최근 24개월 내 4건 동일 정비업체 이용",
      ],
      summary:
        "이미지 조작 의심 + 외산차 고가 부품 반복 교체. 현장 조사 및 원본 사진 재제출 권장.",
    },
  ],

  metrics: {
    total_claims: 14,
    suspicious_edges: 12,
    avg_shop_cost_ratio: 1.42,
    repeat_claimant_count: 5,
    high_risk_node_count: 9,
  },
};

export const NODE_KIND_LABEL: Record<NodeKind, string> = {
  claimant: "청구자",
  shop: "정비업체",
  part: "부품",
};
