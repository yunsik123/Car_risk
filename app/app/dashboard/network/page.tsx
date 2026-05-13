import Link from "next/link";
import {
  NETWORK,
  NODE_KIND_LABEL,
  type GraphEdge,
  type GraphNode,
} from "@/lib/network-data";

export default function NetworkPage() {
  const nodeById = new Map(NETWORK.nodes.map((n) => [n.id, n]));

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <Link
        href="/dashboard"
        className="text-xs text-slate-500 hover:text-slate-800"
      >
        ← 대시보드로
      </Link>

      <header className="mt-3 rounded-xl bg-white p-6 ring-1 ring-slate-200">
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">
          Graph Fraud Risk Layer
        </p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">
          네트워크 기반 사기 탐지
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          청구자·정비업체·부품 노드와 청구 엣지로 구성된 그래프에서 반복 과다
          청구, 청구자-정비업체 공모, 부품 교체 빈도 이상 등의 패턴을 탐지합니다.
          커뮤니티 탐지로 식별된 의심 클러스터는 붉은 배경으로 강조 표시됩니다.
        </p>
      </header>

      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <Stat label="전체 청구" value={NETWORK.metrics.total_claims} />
        <Stat
          label="의심 엣지"
          value={NETWORK.metrics.suspicious_edges}
          tone="rose"
        />
        <Stat
          label="고위험 노드"
          value={NETWORK.metrics.high_risk_node_count}
          tone="rose"
        />
        <Stat
          label="반복 청구자"
          value={NETWORK.metrics.repeat_claimant_count}
          tone="amber"
        />
        <Stat
          label="평균 견적 배율"
          value={`${NETWORK.metrics.avg_shop_cost_ratio.toFixed(2)}×`}
          tone="amber"
        />
      </section>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 rounded-xl bg-white p-5 ring-1 ring-slate-200">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              청구 그래프 (Force Layout · 사전 계산)
            </h2>
            <Legend />
          </div>
          <GraphCanvas />
          <p className="mt-3 text-[11px] text-slate-500">
            노드 색상은 위험 점수(녹색→황색→적색), 크기는 차수(연결 수),
            반투명 적색 영역은 커뮤니티 탐지로 식별된 의심 클러스터입니다.
          </p>
        </section>

        <aside className="space-y-6">
          {NETWORK.clusters.map((c) => (
            <article
              key={c.id}
              className="rounded-xl bg-white p-5 ring-1 ring-rose-200"
            >
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                  ⚠ {c.id}
                </span>
                <span className="font-mono text-xs text-rose-700">
                  risk {c.risk.toFixed(2)}
                </span>
              </div>
              <h3 className="mt-2 text-sm font-bold text-slate-900">
                {c.label}
              </h3>
              <p className="mt-1.5 text-xs leading-5 text-slate-600">
                {c.summary}
              </p>
              <ul className="mt-3 space-y-1.5 text-xs text-slate-700">
                {c.reasons.map((r) => (
                  <li key={r} className="flex gap-2">
                    <span className="mt-1 inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                    {r}
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap gap-1">
                {c.members.map((m) => {
                  const n = nodeById.get(m);
                  if (!n) return null;
                  return (
                    <span
                      key={m}
                      className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {NODE_KIND_LABEL[n.kind]} · {n.label}
                    </span>
                  );
                })}
              </div>
            </article>
          ))}

          <article className="rounded-xl bg-white p-5 ring-1 ring-slate-200">
            <h3 className="text-sm font-bold text-slate-900">탐지 알고리즘</h3>
            <ul className="mt-2 space-y-1.5 text-xs leading-5 text-slate-600">
              <li>
                <strong className="text-slate-800">차수 중심성</strong> — 정비
                업체의 청구자 연결 수가 임계치 초과 시 가중
              </li>
              <li>
                <strong className="text-slate-800">반복 패턴</strong> — 동일
                정비업체-동일 부품 청구 빈도가 평균의 +50% 초과
              </li>
              <li>
                <strong className="text-slate-800">커뮤니티 탐지</strong> —
                Louvain / Label Propagation 으로 의심 군집 식별
              </li>
              <li>
                <strong className="text-slate-800">청구자 연결</strong> — 동일
                사고·동일 주소 청구자 간 엣지 발견 시 가중
              </li>
              <li>
                <strong className="text-slate-800">비용 이상치</strong> — 동종
                업체 대비 평균 견적 비율 (z-score)
              </li>
            </ul>
            <p className="mt-3 text-[11px] text-slate-500">
              실제 구현은 <code>lib/models/graph.ts</code> 에서 NetworkX 또는
              Neo4j 백엔드로 교체 가능합니다.
            </p>
          </article>
        </aside>
      </div>

      <section className="mt-6 rounded-xl bg-white p-5 ring-1 ring-slate-200">
        <h2 className="text-sm font-semibold text-slate-900">노드 목록</h2>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-3 py-2">구분</th>
                <th className="px-3 py-2">이름</th>
                <th className="px-3 py-2">클러스터</th>
                <th className="px-3 py-2 text-right">위험</th>
                <th className="px-3 py-2">비고</th>
              </tr>
            </thead>
            <tbody>
              {NETWORK.nodes.map((n) => (
                <tr key={n.id} className="border-t border-slate-100">
                  <td className="px-3 py-2 text-slate-700">
                    {NODE_KIND_LABEL[n.kind]}
                  </td>
                  <td className="px-3 py-2 font-medium text-slate-900">
                    {n.label}
                  </td>
                  <td className="px-3 py-2">
                    {n.cluster ? (
                      <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[11px] font-semibold text-rose-700 ring-1 ring-rose-200">
                        {n.cluster}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-3 py-2 text-right font-mono text-xs text-slate-800">
                    <RiskPill score={n.risk} />
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-500">
                    {n.meta ?? ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function GraphCanvas() {
  const nodeById = new Map(NETWORK.nodes.map((n) => [n.id, n]));
  const degree = new Map<string, number>();
  for (const e of NETWORK.edges) {
    degree.set(e.from, (degree.get(e.from) ?? 0) + 1);
    degree.set(e.to, (degree.get(e.to) ?? 0) + 1);
  }

  const clusterBounds = computeClusterBounds(NETWORK.nodes);

  return (
    <div className="overflow-hidden rounded-lg bg-gradient-to-br from-slate-50 to-white ring-1 ring-slate-200">
      <svg
        viewBox="0 0 100 100"
        className="h-[520px] w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <radialGradient id="cluster-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(244,63,94,0.35)" />
            <stop offset="100%" stopColor="rgba(244,63,94,0)" />
          </radialGradient>
        </defs>

        {clusterBounds.map((b) => (
          <ellipse
            key={b.id}
            cx={b.cx}
            cy={b.cy}
            rx={b.rx}
            ry={b.ry}
            fill="url(#cluster-glow)"
            stroke="rgba(244,63,94,0.4)"
            strokeWidth={0.25}
            strokeDasharray="0.8 0.6"
          />
        ))}
        {clusterBounds.map((b) => (
          <text
            key={`${b.id}-label`}
            x={b.cx}
            y={b.cy - b.ry - 1}
            textAnchor="middle"
            className="fill-rose-600"
            style={{ fontSize: 2.1, fontWeight: 700 }}
          >
            의심 클러스터 {b.id}
          </text>
        ))}

        {NETWORK.edges.map((e, i) => (
          <EdgeLine key={i} edge={e} nodeById={nodeById} />
        ))}

        {NETWORK.nodes.map((n) => (
          <NodeMark key={n.id} node={n} degree={degree.get(n.id) ?? 1} />
        ))}
      </svg>
    </div>
  );
}

function EdgeLine({
  edge,
  nodeById,
}: {
  edge: GraphEdge;
  nodeById: Map<string, GraphNode>;
}) {
  const a = nodeById.get(edge.from);
  const b = nodeById.get(edge.to);
  if (!a || !b) return null;
  const stroke = edge.suspicious ? "rgba(244,63,94,0.7)" : "rgba(100,116,139,0.4)";
  return (
    <line
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      stroke={stroke}
      strokeWidth={edge.suspicious ? 0.45 + edge.weight * 0.1 : 0.25}
    />
  );
}

function NodeMark({ node, degree }: { node: GraphNode; degree: number }) {
  const r = 1.5 + Math.min(degree, 6) * 0.35;
  const fill =
    node.risk >= 0.6
      ? "#e11d48"
      : node.risk >= 0.35
        ? "#f59e0b"
        : "#10b981";
  const stroke =
    node.kind === "shop"
      ? "#1428A0"
      : node.kind === "claimant"
        ? "#475569"
        : "#7c3aed";
  const shape =
    node.kind === "shop" ? (
      <rect
        x={node.x - r}
        y={node.y - r}
        width={r * 2}
        height={r * 2}
        rx={0.4}
        fill={fill}
        stroke={stroke}
        strokeWidth={0.4}
      />
    ) : node.kind === "part" ? (
      <polygon
        points={trianglePoints(node.x, node.y, r * 1.15)}
        fill={fill}
        stroke={stroke}
        strokeWidth={0.4}
      />
    ) : (
      <circle
        cx={node.x}
        cy={node.y}
        r={r}
        fill={fill}
        stroke={stroke}
        strokeWidth={0.4}
      />
    );

  return (
    <g>
      {shape}
      <text
        x={node.x}
        y={node.y + r + 1.8}
        textAnchor="middle"
        className="fill-slate-700"
        style={{ fontSize: 1.8, fontWeight: 500 }}
      >
        {node.label}
      </text>
    </g>
  );
}

function trianglePoints(cx: number, cy: number, r: number) {
  const top = `${cx},${cy - r}`;
  const left = `${cx - r * 0.866},${cy + r * 0.5}`;
  const right = `${cx + r * 0.866},${cy + r * 0.5}`;
  return `${top} ${left} ${right}`;
}

function computeClusterBounds(nodes: GraphNode[]) {
  const groups: Record<string, GraphNode[]> = {};
  for (const n of nodes) {
    if (!n.cluster) continue;
    (groups[n.cluster] ??= []).push(n);
  }
  return Object.entries(groups).map(([id, ns]) => {
    const xs = ns.map((n) => n.x);
    const ys = ns.map((n) => n.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return {
      id,
      cx: (minX + maxX) / 2,
      cy: (minY + maxY) / 2,
      rx: (maxX - minX) / 2 + 6,
      ry: (maxY - minY) / 2 + 6,
    };
  });
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
      <span className="flex items-center gap-1">
        <span className="inline-block h-2.5 w-2.5 rounded-full bg-slate-400" />
        청구자
      </span>
      <span className="flex items-center gap-1">
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-slate-400" />
        정비업체
      </span>
      <span className="flex items-center gap-1">
        <svg width="12" height="12" viewBox="0 0 12 12">
          <polygon points="6,1 11,11 1,11" fill="#94a3b8" />
        </svg>
        부품
      </span>
      <span className="ml-2 inline-flex items-center gap-1">
        <span className="h-2 w-4 rounded-full bg-emerald-500" />
        <span className="h-2 w-4 rounded-full bg-amber-500" />
        <span className="h-2 w-4 rounded-full bg-rose-500" />
        위험도
      </span>
    </div>
  );
}

function Stat({
  label,
  value,
  tone = "slate",
}: {
  label: string;
  value: number | string;
  tone?: "slate" | "rose" | "amber";
}) {
  const cls = {
    slate: "bg-white text-slate-900 ring-slate-200",
    rose: "bg-rose-50 text-rose-700 ring-rose-200",
    amber: "bg-amber-50 text-amber-700 ring-amber-200",
  }[tone];
  return (
    <div className={`rounded-xl px-4 py-3 ring-1 ${cls}`}>
      <p className="text-[11px]">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}

function RiskPill({ score }: { score: number }) {
  const cls =
    score >= 0.6
      ? "bg-rose-50 text-rose-700 ring-rose-200"
      : score >= 0.35
        ? "bg-amber-50 text-amber-700 ring-amber-200"
        : "bg-emerald-50 text-emerald-700 ring-emerald-200";
  return (
    <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] ring-1 ${cls}`}>
      {score.toFixed(2)}
    </span>
  );
}
