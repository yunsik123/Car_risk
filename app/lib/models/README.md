# 로컬 모델 연결 지점

이 폴더의 함수들은 현재 **데모용 mock 데이터**를 반환합니다.
실제 로컬 모델을 연결할 때 이 함수들의 내부 구현만 교체하면 됩니다.

## 교체 대상

| 파일 | 책임 | 권장 모델 |
|---|---|---|
| `forensics.ts` | 이미지 위변조 탐지 | Noiseprint (Cozzolino & Verdoliva), ELA, PRNU |
| `damage-vision.ts` | 차량 손상 부위/심도 탐지 | YOLOv8 + CarDD 데이터셋 fine-tune |
| `ocr.ts` | 한글 정비견적서 파싱 | PaddleOCR / EasyOCR + 로컬 LLM |
| `graph.ts` | 정비업체/청구자 그래프 위험 | NetworkX + 자체 룰 |

## 통합 방식 제안

각 함수는 파일 경로(또는 base64)를 입력받고 JSON을 반환하는 시그니처입니다.
로컬 모델을 별도 Python FastAPI 서비스로 띄우고, 이 함수에서 fetch 호출만 추가하면 됩니다.

```ts
// 예시: forensics.ts 실제 연동
export async function analyzeForensics(imagePaths: string[]) {
  const res = await fetch("http://localhost:8000/forensics", {
    method: "POST",
    body: JSON.stringify({ images: imagePaths }),
  });
  return res.json();
}
```
