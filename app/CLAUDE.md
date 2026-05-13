@AGENTS.md

# ClaimGuard AI · 프로젝트 요약

생성형 AI 시대의 **비대면 자동차보험 청구 리스크 관리 웹서비스** 데모.
공모전 시연용 프로토타입이며, 사고사진·정비견적서·청구이력·정비업체
네트워크를 통합 분석해 고위험 청구만 사람 심사로 라우팅하는 멀티모달
리스크 스코어링 파이프라인의 프런트엔드를 구현합니다.

## 핵심 원칙

- AI 가 보험금 지급 여부를 결정하지 않는다 (사람 심사 라우팅 전용)
- 모든 판단 근거는 레이어별 점수와 설명 가능한 리포트로 제공
- 로컬 모델로 분석 (외부 LLM/클라우드 API 의존 없음)
- LLM 은 파서·요약기로만 사용. 사기 확정 표현 금지

## 7 레이어 파이프라인

1. Claim Intake Web Portal
2. File Validation Layer
3. OCR & Document Parsing Layer
4. Vehicle Damage Vision Layer
5. **Image Forensics Layer** — Noiseprint + ELA + EXIF
6. Repair Estimate Validation Layer
7. **Graph Fraud Risk Layer** — 청구자·정비업체·부품 그래프 + 커뮤니티 탐지

## 라우트

| 경로 | 설명 |
|---|---|
| `/` | 랜딩 — 파이프라인 개요, 데모 시나리오 진입 |
| `/claim/new` | 고객 청구 5단계 폼 (기본정보 → 사진 → 견적서 → 추가자료 → 검증) |
| `/claim/submitted` | 접수 완료 |
| `/dashboard` | 심사자 청구 큐 (위험도 정렬) |
| `/dashboard/[id]` | 청구 상세 — 레이어별 점수 막대, Noiseprint 포렌식, 사진↔견적 불일치, 정비업체 그래프, AI 요약 리포트 |
| `/dashboard/network` | **네트워크 사기 탐지** — SVG 그래프 시각화, 의심 클러스터 강조, 알고리즘 설명, 노드 목록 |

## 데모 시나리오 (사전 적재)

| 청구 ID | 케이스 | 최종 리스크 |
|---|---|---|
| CLM-2026-000101 | 후면 범퍼 경미 스크래치 + 도색 견적 | 저위험 · 간편 처리 |
| CLM-2026-000102 | 경미 손상에 범퍼/센서/트렁크 교체 견적 + 정비업체 패턴 이상 | 고위험 · 추가 사진 + 담당자 검토 |
| CLM-2026-000103 | Noiseprint 잔차 이상, EXIF 누락, 편집 흔적 | 고위험 · 원본 재제출 + 현장 조사 |

네트워크 페이지에는 두 개의 의심 클러스터가 추가로 사전 정의되어 있습니다.

- **C1**: 스피드오토서비스 + 청구자 3명 + 후방 범퍼/주차 센서 반복 교체
- **C2**: 프리미엄오토케어 + 외산차 좌측 도어/펜더 반복 교체 + Noiseprint 이상 결합

## 폴더 구조

```
app/
├─ app/                       # Next.js App Router 페이지
│  ├─ layout.tsx, page.tsx
│  ├─ claim/new/page.tsx      # 고객 청구 다단계 폼 (client component)
│  ├─ claim/submitted/page.tsx
│  ├─ dashboard/page.tsx      # 청구 큐
│  ├─ dashboard/[id]/page.tsx # 청구 상세 (Promise<params> 비동기)
│  └─ dashboard/network/page.tsx  # 네트워크 사기 탐지 그래프
├─ lib/
│  ├─ types.ts                # 도메인 타입
│  ├─ mock-data.ts            # 청구 시나리오 3종
│  ├─ network-data.ts         # 네트워크 그래프 노드/엣지/클러스터
│  ├─ risk-engine.ts          # 가중 합산, 리스크 등급/라벨
│  └─ models/                 # 로컬 모델 연결 지점 (현재 throw, mock-data 사용)
│     ├─ forensics.ts         #   Noiseprint · ELA · EXIF 분석 자리
│     ├─ damage-vision.ts     #   YOLOv8 / Mask R-CNN 자리
│     ├─ ocr.ts               #   PaddleOCR / EasyOCR 자리
│     ├─ graph.ts             #   그래프 사기 위험 자리
│     └─ README.md            #   연결 가이드
└─ README.md
```

## 로컬 모델 연결 지점

`lib/models/*.ts` 의 함수들은 의도적으로 `throw` 합니다. 데모 화면은
`lib/mock-data.ts` 와 `lib/network-data.ts` 의 사전 계산 결과를 사용하므로,
모델 연결 전후로 UI 는 동일하게 동작합니다.

연결 시점에는 별도의 Python FastAPI 서비스를 띄우고 함수 본문을
`fetch("http://localhost:8000/...")` 호출로 교체하면 됩니다. 권장 구성:

| 레이어 | 권장 모델 / 라이브러리 |
|---|---|
| Image Forensics | Noiseprint (Cozzolino & Verdoliva 2018) + ELA + `exifread` |
| Damage Vision | YOLOv8 / Mask R-CNN, CarDD/Vehide 데이터셋 |
| OCR | PaddleOCR / EasyOCR (한글) + 로컬 LLM 파서 |
| Graph Risk | NetworkX 또는 Neo4j + Louvain/Label Propagation |

## 리스크 스코어링 가중치

```
final = 0.20 × image_manipulation
      + 0.30 × damage_estimate_mismatch
      + 0.20 × repair_cost_outlier
      + 0.15 × graph_fraud
      + 0.10 × claim_history
      + 0.05 × file_validation
```

등급: `< 0.40` 저위험 · `0.40~0.69` 중위험 · `≥ 0.70` 고위험

## 실행

```bash
cd app
npm install   # 최초 1회
npm run dev   # http://localhost:3000
```

## 기술 스택

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript 5
- Tailwind CSS 4
- 그래프 시각화는 외부 라이브러리 없이 SVG 직접 렌더 (사전 계산된 좌표)

## 참고

UX 흐름은 삼성화재 다이렉트·애니카 다이렉트의 비대면 사고접수/보상 청구
공개 안내(사고통보 → 서류 제출 → 보상 처리)를 참고했습니다. 본 서비스는
삼성화재 공식 서비스와 무관한 학습용 프로토타입입니다.
