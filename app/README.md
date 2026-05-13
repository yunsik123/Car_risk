# ClaimGuard AI

생성형 AI 시대의 **비대면 자동차보험 청구 리스크 관리 웹서비스** 데모.
사고사진·정비견적서·청구이력·정비업체 네트워크를 통합 분석해 고위험 청구만
사람 심사로 라우팅하는 멀티모달 스코어링 파이프라인의 프런트엔드 시연입니다.

> 본 데모는 공모전 시연용입니다. AI 가 보험금 지급 여부를 결정하지 않으며,
> 모든 판단 근거는 설명 가능한 리포트로 제공됩니다.

## 빠른 실행

```bash
cd app
npm install   # 최초 1회
npm run dev   # http://localhost:3000
```

## 화면 구성

| 경로 | 설명 |
|---|---|
| `/` | 랜딩 — 파이프라인 개요 + 데모 시나리오 진입점 |
| `/claim/new` | **고객 청구** — 5단계 (기본정보 → 사진 → 견적서 → 추가자료 → 검증) |
| `/claim/submitted` | 접수 완료 |
| `/dashboard` | **심사자 청구 큐** — 위험도 정렬, 처리 경로 표시 |
| `/dashboard/[id]` | 청구 상세 — 7 레이어 점수, Noiseprint 포렌식, 사진↔견적 불일치, 정비업체 그래프 |

## 데모 시나리오 (사전 적재)

| 청구 ID | 케이스 | 최종 리스크 |
|---|---|---|
| CLM-2026-000101 | 후면 범퍼 경미 스크래치 + 도색 견적 | **저위험** · 간편 처리 |
| CLM-2026-000102 | 경미 손상에 범퍼/센서/트렁크 교체 견적 + 정비업체 패턴 이상 | **고위험** · 추가 사진 + 담당자 검토 |
| CLM-2026-000103 | Noiseprint 잔차 이상, EXIF 누락, 편집 흔적 | **고위험** · 원본 재제출 + 현장조사 |

## 폴더 구조

```
app/
├─ app/                       # Next.js App Router 페이지
│  ├─ page.tsx                # 랜딩
│  ├─ claim/new/page.tsx      # 고객 청구 다단계 폼
│  ├─ claim/submitted/page.tsx
│  ├─ dashboard/page.tsx      # 심사자 청구 큐
│  └─ dashboard/[id]/page.tsx # 청구 상세 (리스크 리포트)
├─ lib/
│  ├─ types.ts                # 도메인 타입
│  ├─ mock-data.ts            # 데모 시나리오 3종
│  ├─ risk-engine.ts          # 가중 합산, 리스크 등급/라벨
│  └─ models/                 # 로컬 모델 연결 지점 (현재 throw, mock-data 사용)
│     ├─ forensics.ts         #   Noiseprint · ELA · EXIF 분석 자리
│     ├─ damage-vision.ts     #   YOLOv8 / Mask R-CNN 자리
│     ├─ ocr.ts               #   PaddleOCR / EasyOCR 자리
│     ├─ graph.ts             #   그래프 사기 위험 자리
│     └─ README.md            #   연결 가이드
```

## 로컬 모델을 어떻게 끼워 넣는가

`lib/models/*.ts` 의 함수들은 현재 의도적으로 `throw` 합니다. 데모 화면은
`lib/mock-data.ts` 의 사전 계산 결과를 사용하므로, 모델 연결 전후로 UI 는
동일하게 동작합니다.

연결 시점에는 별도의 Python FastAPI 서비스를 띄우고 위 함수 본문을
`fetch("http://localhost:8000/...")` 호출로 교체하면 됩니다. 권장 구성:

| 레이어 | 권장 모델 / 라이브러리 |
|---|---|
| Image Forensics | [Noiseprint](https://github.com/grip-unina/noiseprint) (Cozzolino & Verdoliva, 2018) + ELA + `exifread` |
| Damage Vision | YOLOv8 또는 Mask R-CNN, CarDD/Vehide 데이터셋 fine-tune |
| OCR | PaddleOCR / EasyOCR (한글) + 로컬 LLM 파서 |
| Graph Risk | NetworkX 룰 또는 Neo4j + community detection |

LLM 사용 원칙: 파싱·요약·설명 보조만 담당. 보험금 지급 판단, 사기 확정,
사진에 없는 손상 추론 금지.

## 기술 스택

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript 5
- Tailwind CSS 4

## 참고

UX 흐름은 삼성화재 다이렉트·애니카 다이렉트의 비대면 사고접수/보상 청구
공개 안내(사고통보 → 서류 제출 → 보상 처리)를 참고했습니다. 단, 본 서비스는
삼성화재 공식 서비스와 무관한 학습용 프로토타입입니다.
