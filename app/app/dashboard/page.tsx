import Link from "next/link";
import { DEMO_CLAIMS, ACCIDENT_TYPE_LABEL } from "@/lib/mock-data";
import { RISK_LEVEL_LABEL, ROUTING_LABEL } from "@/lib/risk-engine";

export default function DashboardPage() {
  const claims = DEMO_CLAIMS.slice().sort(
    (a, b) => b.report.claim_risk_score - a.report.claim_risk_score,
  );

  const total = claims.length;
  const high = claims.filter((c) => c.report.risk_level === "high").length;
  const medium = claims.filter((c) => c.report.risk_level === "medium").length;
  const low = claims.filter((c) => c.report.risk_level === "low").length;

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
            심사자 대시보드
          </p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">
            청구 리스크 큐
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            위험도 높은 청구부터 먼저 표시됩니다. 행을 클릭하면 레이어별 분석
            결과와 권장 조치를 볼 수 있습니다.
          </p>
        </div>
        <Link
          href="/dashboard/network"
          className="self-start rounded-md bg-[var(--brand)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--brand-dark)] sm:self-auto"
        >
          네트워크 사기 탐지 →
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="전체 청구" value={total} />
        <Stat label="고위험" value={high} tone="rose" />
        <Stat label="중위험" value={medium} tone="amber" />
        <Stat label="저위험" value={low} tone="emerald" />
      </div>

      <div className="mt-6 overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
        <table className="w-full border-collapse text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 text-left">청구 ID</th>
              <th className="px-4 py-3 text-left">가입자</th>
              <th className="px-4 py-3 text-left">사고 유형</th>
              <th className="px-4 py-3 text-left">정비업체</th>
              <th className="px-4 py-3 text-right">청구금액</th>
              <th className="px-4 py-3 text-right">리스크</th>
              <th className="px-4 py-3 text-left">처리 경로</th>
            </tr>
          </thead>
          <tbody>
            {claims.map((c) => (
              <tr
                key={c.basic.claim_id}
                className="border-t border-slate-100 hover:bg-slate-50"
              >
                <td className="px-4 py-3">
                  <Link
                    href={`/dashboard/${c.basic.claim_id}`}
                    className="font-mono text-xs text-[var(--brand)] hover:underline"
                  >
                    {c.basic.claim_id}
                  </Link>
                </td>
                <td className="px-4 py-3 text-slate-800">
                  {c.basic.user_name}
                  <div className="text-[11px] text-slate-500">
                    {c.basic.vehicle_number}
                  </div>
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {ACCIDENT_TYPE_LABEL[c.basic.accident_type]}
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {c.basic.repair_shop_name}
                </td>
                <td className="px-4 py-3 text-right tabular-nums text-slate-800">
                  {c.ocr.total_cost.toLocaleString()} 원
                </td>
                <td className="px-4 py-3 text-right">
                  <RiskBadge
                    level={c.report.risk_level}
                    score={c.report.claim_risk_score}
                  />
                </td>
                <td className="px-4 py-3 text-slate-700">
                  {ROUTING_LABEL[c.report.routing_decision]}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number;
  tone?: "slate" | "rose" | "amber" | "emerald";
}) {
  const toneClass = {
    slate: "bg-white text-slate-900 ring-slate-200",
    rose: "bg-rose-50 text-rose-700 ring-rose-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  }[tone];
  return (
    <div className={`rounded-xl px-4 py-3 ring-1 ${toneClass}`}>
      <p className="text-xs">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function RiskBadge({
  level,
  score,
}: {
  level: "low" | "medium" | "high";
  score: number;
}) {
  const cls = {
    low: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    medium: "bg-amber-50 text-amber-700 ring-amber-200",
    high: "bg-rose-50 text-rose-700 ring-rose-200",
  }[level];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${cls}`}
    >
      <span className="font-mono">{score.toFixed(2)}</span>
      <span>· {RISK_LEVEL_LABEL[level]}</span>
    </span>
  );
}
