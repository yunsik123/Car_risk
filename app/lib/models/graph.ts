import type { GraphRisk } from "../types";

/**
 * 그래프 기반 사기 위험 분석
 *
 * TODO(연결): 청구자-정비업체-부품-차량 그래프를 NetworkX 또는 Neo4j로 구성.
 *   - 동일 정비업체 반복 패턴
 *   - 동일 청구자 반복 패턴
 *   - 부품 교체 빈도 이상치
 *   - 커뮤니티 탐지로 공모 그룹 식별
 */
export async function analyzeGraphRisk(input: {
  user_name: string;
  vehicle_number: string;
  repair_shop_name: string;
}): Promise<GraphRisk> {
  void input;
  throw new Error("analyzeGraphRisk: not implemented. 로컬 모델 연결 필요.");
}
