import Link from "next/link";

export default function Home() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <section className="rounded-2xl bg-gradient-to-br from-[var(--brand)] to-[var(--brand-dark)] px-8 py-12 text-white shadow-sm">
        <p className="text-xs uppercase tracking-widest text-white/70">
          Generative AI Era · Claim Risk Management
        </p>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">
          비대면 자동차보험 청구,
          <br />
          사람이 마지막에 판단합니다.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-6 text-white/85">
          ClaimGuard AI 는 사고사진·정비견적서·청구이력·정비업체 네트워크를
          통합 분석해 고위험 청구만 사람 심사로 라우팅합니다. AI 가 보험금 지급
          여부를 결정하지 않으며, 모든 판단 근거는 설명 가능한 리포트로
          제공됩니다.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/claim/new"
            className="rounded-md bg-white px-4 py-2.5 text-sm font-semibold text-[var(--brand)] hover:bg-slate-100"
          >
            고객 청구 시뮬레이션
          </Link>
          <Link
            href="/dashboard"
            className="rounded-md border border-white/40 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
          >
            심사자 대시보드 보기
          </Link>
        </div>
      </section>

      <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FeatureCard
          step="01"
          title="Image Forensics"
          body="Noiseprint, ELA, EXIF 메타데이터 다중 분석으로 생성형 AI · 포토샵 조작 흔적을 탐지합니다."
        />
        <FeatureCard
          step="02"
          title="Damage ↔ Estimate"
          body="사진상 손상 부위·심도와 정비견적서 항목의 논리적 일치성을 검증합니다."
        />
        <FeatureCard
          step="03"
          title="Graph Fraud Risk"
          body="청구자·정비업체·부품·사고유형 그래프에서 반복 과다청구와 공모 패턴을 탐지합니다."
        />
      </section>

      <section className="mt-10 grid grid-cols-1 gap-6 rounded-xl bg-white p-6 ring-1 ring-slate-200 sm:grid-cols-2">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            7개 레이어 통합 파이프라인
          </h2>
          <ol className="mt-3 space-y-1.5 text-sm text-slate-700">
            {[
              "Claim Intake Web Portal",
              "File Validation Layer",
              "OCR & Document Parsing Layer",
              "Vehicle Damage Vision Layer",
              "Image Forensics Layer (Noiseprint · ELA)",
              "Repair Estimate Validation Layer",
              "Graph Fraud Risk Layer",
            ].map((s, i) => (
              <li key={s} className="flex gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-soft)] text-[11px] font-semibold text-[var(--brand)]">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            데모 시나리오
          </h2>
          <p className="mt-3 text-xs text-slate-500">
            아래 3개 청구 건이 대시보드에 사전 적재되어 있습니다.
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <ScenarioRow
              id="CLM-2026-000101"
              label="정상 청구"
              tone="low"
              desc="후면 범퍼 경미 스크래치, 도색 견적"
            />
            <ScenarioRow
              id="CLM-2026-000102"
              label="과다견적 의심"
              tone="high"
              desc="경미 손상에 부품 교체 다수, 정비업체 패턴 이상"
            />
            <ScenarioRow
              id="CLM-2026-000103"
              label="이미지 조작 의심"
              tone="high"
              desc="Noiseprint 이상, EXIF 누락, 편집 흔적"
            />
          </ul>
        </div>
      </section>
    </div>
  );
}

function FeatureCard({
  step,
  title,
  body,
}: {
  step: string;
  title: string;
  body: string;
}) {
  return (
    <div className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
      <p className="text-xs font-mono text-[var(--brand)]">{step}</p>
      <h3 className="mt-1 text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
    </div>
  );
}

function ScenarioRow({
  id,
  label,
  tone,
  desc,
}: {
  id: string;
  label: string;
  tone: "low" | "high";
  desc: string;
}) {
  const toneClass =
    tone === "low"
      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
      : "bg-rose-50 text-rose-700 ring-rose-200";
  return (
    <li>
      <Link
        href={`/dashboard/${id}`}
        className="flex items-center justify-between rounded-lg ring-1 ring-slate-200 px-3 py-2 hover:bg-slate-50"
      >
        <div className="flex flex-col">
          <span className="text-xs font-mono text-slate-500">{id}</span>
          <span className="text-sm text-slate-800">{desc}</span>
        </div>
        <span
          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${toneClass}`}
        >
          {label}
        </span>
      </Link>
    </li>
  );
}
