import type { ForensicsResult } from "../types";

/**
 * 이미지 포렌식 분석 - Noiseprint + ELA + EXIF 검증
 *
 * TODO(로컬 모델 연결): 아래 구현을 실제 모델 호출로 교체.
 *   - Noiseprint: https://github.com/grip-unina/noiseprint
 *   - ELA (Error Level Analysis): OpenCV로 직접 구현 가능
 *   - EXIF 분석: exifread / piexif
 *
 * 입력: 업로드된 이미지 파일 경로 배열
 * 출력: ForensicsResult (각 이미지별 점수 + 통합 점수)
 */
export async function analyzeForensics(
  imagePaths: string[],
): Promise<ForensicsResult> {
  void imagePaths;
  throw new Error(
    "analyzeForensics: not implemented. 로컬 모델 연결 필요. " +
      "현재 데모는 lib/mock-data.ts 의 사전 계산 결과를 사용합니다.",
  );
}
