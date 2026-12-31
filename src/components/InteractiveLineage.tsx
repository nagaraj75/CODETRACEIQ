import { useState } from "react";
import { useReducedMotion } from "./Reveal";

export type LineageEdgeType = "explicit" | "estimated" | "gap";

export type LineageNode = {
  id: string;
  label: string;
  short: string;
  edgeIn: LineageEdgeType | null;
  actor: string;
  timestamp: string;
  hash: string;
  detail: string;
};

const DEFAULT_NODES: LineageNode[] = [
  {
    id: "session",
    label: "AI Session",
    short: "sess_94a2",
    edgeIn: null,
    actor: "AI coding assistant (provider-neutral)",
    timestamp: "2026-12-30 09:12:04 UTC",
    hash: "sha256:94a2e8…c1f0",
    detail: "Model/session telemetry captured via adapter. Prompt hash retained; raw prompt stored only if consent & policy allow.",
  },
  {
    id: "snippet",
    label: "Generated Snippet",
    short: "lines 120–158",
    edgeIn: "explicit",
    actor: "Code suggestion accepted",
    timestamp: "2026-12-30 09:12:19 UTC",
    hash: "sha256:4f8b12…77d9",
    detail: "Token + AST fingerprint indexed at insertion time. Explicit hash link connects snippet back to the AI session event.",
  },
  {
    id: "edit",
    label: "Developer Edit",
    short: "14% delta",
    edgeIn: "estimated",
    actor: "dev@enterprise.example",
    timestamp: "2026-12-30 09:24:51 UTC",
    hash: "sha256:8c30aa…02be",
    detail: "Local refactoring changed variable names and error handling. Estimated link computed via AST similarity (confidence: 0.88).",
  },
  {
    id: "commit",
    label: "Git Commit",
    short: "a1b2c3d4",
    edgeIn: "explicit",
    actor: "git hook / CI intake",
    timestamp: "2026-12-30 09:31:08 UTC",
    hash: "blob:a1b2c3d4…5e91",
    detail: "Committed to branch feat/ast-parser. Blob SHA-256 and commit parent recorded explicitly in the provenance graph.",
  },
  {
    id: "pr",
    label: "Pull Request",
    short: "PR #418",
    edgeIn: "explicit",
    actor: "CODETRACE IQ PR Gate",
    timestamp: "2026-12-30 09:33:42 UTC",
    hash: "job:ctiq-000184",
    detail: "Triggers 8-stage agentic pipeline: similarity, license resolution, risk tier, challenge agent, verification check.",
  },
  {
    id: "release",
    label: "Release Gate",
    short: "Policy v7",
    edgeIn: "gap",
    actor: "Deterministic policy engine",
    timestamp: "Pending disposition",
    hash: "policy:ip-policy-7",
    detail: "Awaiting human legal disposition due to uncertain inferred license. Never auto-cleared while an evidence gap exists.",
  },
];

export function InteractiveLineage({
  nodes = DEFAULT_NODES,
  compact = false,
}: {
  nodes?: LineageNode[];
  compact?: boolean;
}) {
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState(nodes[1]?.id ?? nodes[0]?.id);
  const [filter, setFilter] = useState<"all" | LineageEdgeType>("all");

  const active = nodes.find((n) => n.id === selectedId) ?? nodes[0];

  const edgeColor = (t: LineageEdgeType) =>
    t === "explicit" ? "#12a8e0" : t === "estimated" ? "#7c3aed" : "#94a3b8";

  const edgeLabel = (t: LineageEdgeType) =>
    t === "explicit" ? "Explicit" : t === "estimated" ? "Estimated" : "Gap";

  return (
    <div className={`lineage-interactive${compact ? " is-compact" : ""}`}>
      <div className="lineage-toolbar">
        <div className="seg" role="group" aria-label="Filter provenance edge type">
          {(
            [
              ["all", "All edges"],
              ["explicit", "Explicit"],
              ["estimated", "Estimated"],
              ["gap", "Gap"],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={filter === val ? "on" : ""}
              aria-pressed={filter === val}
              onClick={() => setFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>
        <span className="lineage-hint">Click any node to inspect its evidence record</span>
      </div>

      <div className="lineage-svg-wrap">
        <svg
          className="lineage-svg"
          viewBox={`0 0 ${nodes.length * 195} 150`}
          role="img"
          aria-label="Interactive provenance lineage graph from AI session to release gate"
        >
          {nodes.map((node, i) => {
            const x = i * 195 + 16;
            const y = 34;
            const w = 152;
            const h = 78;
            const isSel = node.id === selectedId;
            const prevEdge = node.edgeIn;
            const edgeVisible =
              !prevEdge || filter === "all" || filter === prevEdge;

            return (
              <g key={node.id}>
                {i > 0 && prevEdge && (
                  <g opacity={edgeVisible ? 1 : 0.16}>
                    <line
                      x1={x - 27}
                      y1={y + h / 2}
                      x2={x}
                      y2={y + h / 2}
                      stroke={edgeColor(prevEdge)}
                      strokeWidth="3.5"
                      strokeDasharray={
                        prevEdge === "explicit"
                          ? undefined
                          : prevEdge === "estimated"
                          ? "7 5"
                          : "3 5"
                      }
                      className={!reduced && edgeVisible ? "lineage-flow-line" : ""}
                    />
                    <polygon
                      points={`${x},${y + h / 2} ${x - 8},${y + h / 2 - 5} ${x - 8},${y + h / 2 + 5}`}
                      fill={edgeColor(prevEdge)}
                    />
                    <text
                      x={x - 14}
                      y={y + h / 2 - 12}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill={edgeColor(prevEdge)}
                    >
                      {edgeLabel(prevEdge)}
                    </text>
                  </g>
                )}

                <g
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.label}: ${node.short}`}
                  aria-pressed={isSel}
                  className="lineage-svg-node"
                  onClick={() => setSelectedId(node.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedId(node.id);
                    }
                  }}
                >
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx="14"
                    fill={isSel ? "#0a2440" : "#f4f8ff"}
                    stroke={isSel ? "#12a8e0" : prevEdge === "gap" ? "#94a3b8" : "#cbd5e1"}
                    strokeWidth={isSel ? "2.8" : "1.6"}
                  />
                  <text
                    x={x + w / 2}
                    y={y + 32}
                    textAnchor="middle"
                    fontSize="13.5"
                    fontWeight="700"
                    fill={isSel ? "#ffffff" : "#0a2440"}
                  >
                    {node.label}
                  </text>
                  <text
                    x={x + w / 2}
                    y={y + 54}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="600"
                    fill={isSel ? "#7dd3fc" : "#51637a"}
                  >
                    {node.short}
                  </text>
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="lineage-detail-card" aria-live="polite">
        <div className="lineage-detail-head">
          <h4>{active.label}</h4>
          <span
            className={`badge-pill edge-${active.edgeIn ?? "origin"}`}
          >
            {active.edgeIn ? `${edgeLabel(active.edgeIn)} link` : "Origin event"}
          </span>
        </div>
        <p className="lineage-detail-desc">{active.detail}</p>
        <dl className="lineage-meta">
          <div>
            <dt>Actor / Source</dt>
            <dd>{active.actor}</dd>
          </div>
          <div>
            <dt>Timestamp</dt>
            <dd>{active.timestamp}</dd>
          </div>
          <div>
            <dt>Artifact / Hash</dt>
            <dd><code>{active.hash}</code></dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
