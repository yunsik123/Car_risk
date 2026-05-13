import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ACCIDENT_TYPE_LABEL,
  IMAGE_TYPE_LABEL,
  REPAIR_METHOD_LABEL,
  getClaim,
  DEMO_CLAIMS,
} from "@/lib/mock-data";
import {
  RISK_LABELS,
  RISK_LEVEL_LABEL,
  RISK_WEIGHTS,
  ROUTING_LABEL,
} from "@/lib/risk-engine";
import type { RiskScores } from "@/lib/types";

export function generateStaticParams() {
  return DEMO_CLAIMS.map((c) => ({ id: c.basic.claim_id }));
}

export default async function ClaimDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const claim = getClaim(id);
  if (!claim) notFound();

  const r = claim.report;
  const levelLabel = RISK_LEVEL_LABEL[r.risk_level];
  const levelCls = {
    low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    medium: "bg-amber-50 text-amber-700 ring-amber-200",
    high: "bg-rose-50 text-rose-700 ring-rose-200",
  }[r.risk_level];

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link
        href="/dashboard"
        className="text-xs text-slate-500 hover:text-slate-800"
      >
        ← 대시보드로
      </Link>

      <header className="mt-3 flex flex-col gap-4 rounded-xl bg-white p-6 ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-xs text-slate-500">
            {claim.basic.claim_id}
          </p>
          <h1 className="mt-1 text-xl font-bold text-slate-900">
            {claim.basic.user_name} · {claim.basic.vehicle_model} (
            {claim.basic.vehicle_number})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {ACCIDENT_TYPE_LABEL[claim.basic.accident_type]} ·{" "}
            {claim.basic.accident_location} ·{" "}
            {new Date(claim.basic.accident_datetime).toLocaleString("ko-KR")}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 sm:items-end">
          <span
            className={`rounded-full px-3 py-1 text-sm font-bold ring-1 ${levelCls}`}
          >
            {levelLabel} · {r.claim_risk_score.toFixed(2)}
          </span>
          <span className="text-xs text-slate-500">
            처리 경로:{" "}
            <strong className="text-slate-800">
              {ROUTING_LABEL[r.routing_decision]}
            </strong>
          </span>
        </div>
      </header>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 space-y-6">
          <Card title="레이어별 위험 점수" subtitle="가중 합산으로 최종 점수 산출">
            <ScoreBars scores={r.scores} />
          </Card>

          <Card
            title="AI 요약 리포트"
            subtitle="LLM 은 판정자가 아니라 보조 분석가입니다"
          >
            <p className="whitespace-pre-line text-sm leading-7 text-slate-800">
              {r.explanation}
            </p>
            <h4 className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              권장 조치
            </h4>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
              {r.required_actions.map((a) => (
                <li key={a} className="flex gap-2">
                  <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--brand)]" />
                  {a}
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="이미지 포렌식 (Noiseprint · ELA · EXIF)"
            subtitle={
              claim.forensics.overall_warning
                ? "위변조 의심 신호 다중 검출"
                : "정상 범위"
            }
          >
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-3">
              <Metric
                label="이미지 조작 종합"
                value={claim.forensics.image_manipulation_score}
                bold
              />
              <Metric label="EXIF 위험" value={claim.forensics.exif_risk} />
              <Metric
                label="압축 이상치"
                value={claim.forensics.compression_anomaly_score}
              />
              <Metric
                label="노이즈 불일치"
                value={claim.forensics.noise_inconsistency_score}
              />
              <Metric
                label="인페인팅 확률"
                value={claim.forensics.inpainting_probability}
              />
              <Metric
                label="Noiseprint 이상치"
                value={claim.forensics.noiseprint_anomaly_score}
                highlight
              />
              <Metric
                label="과거 사진 유사도"
                value={claim.forensics.duplicate_similarity_score}
              />
            </div>

            {claim.forensics.per_image.length > 0 && (
              <div className="mt-4 space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  이미지별 상세
                </h4>
                {claim.forensics.per_image.map((p) => (
                  <div
                    key={p.filename}
                    className="rounded-md bg-slate-50 p-3 ring-1 ring-slate-200"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-slate-700">
                        {p.filename}
                      </span>
                      <span className="font-mono text-xs text-rose-700">
                        {p.manipulation_score.toFixed(2)}
                      </span>
                    </div>
                    {p.flags.length > 0 && (
                      <ul className="mt-1.5 space-y-1 text-xs text-slate-600">
                        {p.flags.map((f) => (
                          <li key={f}>· {f}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card
            title="사진-견적서 불일치 분석"
            subtitle="차량 손상 탐지 결과와 정비견적서 항목의 논리 일치성"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  사진 분석 결과
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-slate-800">
                  {claim.vision.detected_damage_parts.map((d, i) => (
                    <li
                      key={i}
                      className="rounded-md bg-slate-50 p-3 ring-1 ring-slate-200"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{d.part}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${
                            d.severity === "minor"
                              ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                              : d.severity === "moderate"
                                ? "bg-amber-50 text-amber-700 ring-amber-200"
                                : "bg-rose-50 text-rose-700 ring-rose-200"
                          }`}
                        >
                          {d.severity}
                        </span>
                      </div>
                      <div className="mt-1 text-xs text-slate-600">
                        {d.damage_type} · 손상비율{" "}
                        {(d.damage_area_ratio * 100).toFixed(0)}% · 교체확률{" "}
                        {(d.replacement_probability * 100).toFixed(0)}%
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  견적서 항목
                </h4>
                <ul className="mt-2 space-y-2 text-sm text-slate-800">
                  {claim.ocr.repair_items.map((it, i) => (
                    <li
                      key={i}
                      className="rounded-md bg-slate-50 p-3 ring-1 ring-slate-200"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-medium">{it.part_name}</span>
                        <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {REPAIR_METHOD_LABEL[it.repair_method]}
                        </span>
                      </div>
                      <div className="mt-1 text-xs tabular-nums text-slate-600">
                        부품{" "}
                        {it.part_cost.toLocaleString()} / 공임{" "}
                        {it.labor_cost.toLocaleString()} / 도색{" "}
                        {it.painting_cost.toLocaleString()}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {claim.estimate_validation.suspicious_items.length > 0 && (
              <div className="mt-4 rounded-md bg-rose-50 p-3 ring-1 ring-rose-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-rose-700">
                  의심 항목
                </h4>
                <ul className="mt-2 space-y-1.5 text-sm text-rose-900">
                  {claim.estimate_validation.suspicious_items.map((s, i) => (
                    <li key={i}>
                      <span className="font-medium">· {s.item}</span>
                      <span className="ml-2 text-xs text-rose-700">
                        {s.reason}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          <Card
            title="정비업체·청구자 네트워크"
            subtitle="동일 정비업체와 청구자, 부품 교체 빈도 그래프 분석"
          >
            <div className="grid grid-cols-2 gap-2 text-xs sm:grid-cols-4">
              <Metric
                label="그래프 종합"
                value={claim.graph.graph_fraud_risk_score}
                bold
              />
              <Metric
                label="정비업체 위험"
                value={claim.graph.repair_shop_risk_score}
              />
              <Metric
                label="청구이력 위험"
                value={claim.graph.claimant_history_score}
              />
              <Metric
                label="부품 패턴"
                value={claim.graph.part_replacement_pattern_score}
              />
            </div>
            <ul className="mt-4 space-y-1.5 text-sm text-slate-700">
              {claim.graph.notes.map((n) => (
                <li key={n} className="flex gap-2">
                  <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  {n}
                </li>
              ))}
            </ul>
          </Card>
        </section>

        <aside className="space-y-6">
          <Card title="제출된 사진" subtitle={`${claim.images.length}장`}>
            <div className="grid grid-cols-2 gap-2">
              {claim.images.map((img) => (
                <div
                  key={img.filename}
                  className="flex h-24 flex-col items-center justify-end rounded-md p-2 text-center text-[11px] text-white"
                  style={{ background: img.placeholder_color }}
                >
                  <span className="rounded bg-black/40 px-1.5 py-0.5">
                    {IMAGE_TYPE_LABEL[img.type]}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[11px] text-slate-500">
              데모용 placeholder. 실제 환경에서는 업로드된 사진 썸네일이
              표시됩니다.
            </p>
          </Card>

          <Card title="파일 검증" subtitle="제출 직후 자동 수행">
            <ul className="space-y-1.5 text-sm text-slate-700">
              <li>
                품질 점수:{" "}
                <strong>
                  {claim.file_validation.image_quality_score.toFixed(2)}
                </strong>
              </li>
              <li>
                EXIF 보존:{" "}
                <strong>
                  {claim.file_validation.exif_available ? "예" : "아니오"}
                </strong>
              </li>
              <li>
                중복 파일:{" "}
                <strong>
                  {claim.file_validation.duplicate_file_detected
                    ? "탐지"
                    : "없음"}
                </strong>
              </li>
              {claim.file_validation.notes.map((n) => (
                <li key={n} className="text-xs text-slate-600">
                  · {n}
                </li>
              ))}
            </ul>
          </Card>

          <Card title="OCR 추출 요약">
            <dl className="space-y-1.5 text-sm">
              <DRow k="정비업체" v={claim.ocr.repair_shop_name} />
              <DRow k="발행일" v={claim.ocr.issue_date} />
              <DRow k="차량번호" v={claim.ocr.vehicle_number} />
              <DRow
                k="총 견적"
                v={`${claim.ocr.total_cost.toLocaleString()} 원`}
              />
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function Card({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
      <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function Metric({
  label,
  value,
  bold,
  highlight,
}: {
  label: string;
  value: number;
  bold?: boolean;
  highlight?: boolean;
}) {
  const color =
    value >= 0.7
      ? "text-rose-700"
      : value >= 0.4
        ? "text-amber-700"
        : "text-emerald-700";
  return (
    <div
      className={`rounded-md p-2.5 ring-1 ${
        highlight
          ? "bg-[var(--brand-soft)] ring-[var(--brand)]/30"
          : "bg-slate-50 ring-slate-200"
      }`}
    >
      <p className="text-[11px] text-slate-500">{label}</p>
      <p
        className={`mt-0.5 font-mono tabular-nums ${color} ${
          bold ? "text-base font-bold" : "text-sm"
        }`}
      >
        {value.toFixed(2)}
      </p>
    </div>
  );
}

function ScoreBars({ scores }: { scores: RiskScores }) {
  const entries = (Object.keys(scores) as Array<keyof RiskScores>).map((k) => ({
    key: k,
    label: RISK_LABELS[k],
    score: scores[k],
    weight: RISK_WEIGHTS[k],
    contribution: scores[k] * RISK_WEIGHTS[k],
  }));
  return (
    <ul className="space-y-3">
      {entries.map((e) => (
        <li key={e.key}>
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-700">
              {e.label}{" "}
              <span className="text-slate-400">
                · 가중치 {(e.weight * 100).toFixed(0)}%
              </span>
            </span>
            <span className="font-mono tabular-nums text-slate-800">
              {e.score.toFixed(2)}{" "}
              <span className="text-slate-400">
                → +{e.contribution.toFixed(3)}
              </span>
            </span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full ${
                e.score >= 0.7
                  ? "bg-rose-500"
                  : e.score >= 0.4
                    ? "bg-amber-500"
                    : "bg-emerald-500"
              }`}
              style={{ width: `${Math.min(100, e.score * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

function DRow({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-500">{k}</dt>
      <dd className="text-slate-800">{v}</dd>
    </div>
  );
}
