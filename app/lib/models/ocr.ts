import type { OCRResult } from "../types";

/**
 * 정비견적서 OCR + 구조화
 *
 * TODO(로컬 모델 연결): PaddleOCR / EasyOCR 한글 모델 + 로컬 LLM 파서.
 *   - LLM은 파서로만 사용. 원문에 없는 값은 "unknown" 처리.
 */
export async function parseRepairEstimate(
  documentPath: string,
): Promise<OCRResult> {
  void documentPath;
  throw new Error(
    "parseRepairEstimate: not implemented. 로컬 모델 연결 필요.",
  );
}
