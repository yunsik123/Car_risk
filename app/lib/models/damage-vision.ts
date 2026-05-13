import type { VisionResult } from "../types";

/**
 * 차량 손상 탐지 - 부위/유형/심도 분류
 *
 * TODO(로컬 모델 연결): YOLOv8 또는 Mask R-CNN 로컬 추론으로 교체.
 *   - 권장 데이터셋: CarDD, Vehide
 *   - 출력: 부위별 bbox/mask + 손상 유형 + 심도 분류
 */
export async function detectVehicleDamage(
  imagePaths: string[],
): Promise<VisionResult> {
  void imagePaths;
  throw new Error(
    "detectVehicleDamage: not implemented. 로컬 모델 연결 필요.",
  );
}
