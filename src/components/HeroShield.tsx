import { useEffect, useState, type CSSProperties, type MouseEvent } from "react";
import { useReducedMotion } from "./Reveal";

type ShieldNode = {
  id: string;
  label: string;
  short: string;
  agent: string;
  status: string;
  detail: string;
  targetSection: string;
  demoTab: string;
  color: string;
  /** Percentage positions on the shield graphic (512x560 aspect-ish) */
  x: number;
  y: number;
  /** SVG path in 0..1000 x 0..1000 viewBox connecting node to center lens */
  path: string;
};

const SHIELD_NODES: ShieldNode[] = [
  {
    id: "code",
    label: "Code & AST Engine",
    short: "</> AST",
    agent: "Code Similarity Agent",
    status: "Fingerprinting active",
    detail:
      "Token fingerprints and AST-aware comparison inspect generated fragments and retain exact match spans against approved corpora.",
    targetSection: "#pipeline",
    demoTab: "diff",
    color: "#22d3ee",
    x: 50,
    y: 23.5,
    path: "M 500 235 L 500 545",
  },
  {
    id: "git",
    label: "Git & Commit Lineage",
    short: "Lineage",
    agent: "Provenance Mapper Agent",
    status: "Linking events",
    detail:
      "Links AI session output → developer edits → commits → PR → release, marking every edge explicit, estimated, or gap.",
    targetSection: "#lineage",
    demoTab: "diff",
    color: "#38bdf8",
    x: 27.5,
    y: 36,
    path: "M 275 360 L 420 445 L 470 545",
  },
  {
    id: "ip",
    label: "IP & Copyright Signals",
    short: "© IP Signal",
    agent: "IP Risk Analyst Agent",
    status: "Scoring factors",
    detail:
      "Evaluates similarity strength, distribution exposure, and source identity confidence with visible factors — never one opaque number.",
    targetSection: "#risk",
    demoTab: "challenge",
    color: "#0ea5e9",
    x: 20,
    y: 55.5,
    path: "M 200 555 L 350 555 L 425 605",
  },
  {
    id: "legal",
    label: "License & Legal Review",
    short: "⚖ Legal",
    agent: "License & Obligation + Legal Orchestrator",
    status: "Routing review",
    detail:
      "Separates declared vs inferred licenses, maps obligations, and routes material findings to OSPO/legal counsel for human disposition.",
    targetSection: "#personas",
    demoTab: "review",
    color: "#a78bfa",
    x: 72.5,
    y: 36,
    path: "M 725 360 L 580 445 L 530 545",
  },
  {
    id: "evidence",
    label: "Evidence Packet",
    short: "Evidence",
    agent: "Audit & Packet Builder",
    status: "Hashing artifacts",
    detail:
      "Packages blob SHA-256 hashes, match spans, model metadata, policy versions, and immutable chain-of-custody logs (JSON/CSV).",
    targetSection: "#evidence",
    demoTab: "evidence",
    color: "#c084fc",
    x: 80,
    y: 55.5,
    path: "M 800 555 L 650 555 L 575 605",
  },
  {
    id: "verify",
    label: "Verification & Release Gate",
    short: "✓ Verify",
    agent: "Verification Agent + Policy Gate",
    status: "Fail-closed guard",
    detail:
      "Checks hashes, spans, corpus snapshot, and policy version. Broken evidence fails closed; deterministic policy emits block / warn / allow.",
    targetSection: "#gate",
    demoTab: "policy",
    color: "#34d399",
    x: 50,
    y: 71,
    path: "M 500 710 L 500 560",
  },
];

export function HeroShield({
  onLaunchDemo,
}: {
  onLaunchDemo: (tab?: string) => void;
}) {
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string>("verify");
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [autoCycle, setAutoCycle] = useState(!reduced);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  useEffect(() => {
    if (!autoCycle || reduced) return;
    const timer = setInterval(() => {
      setSelectedId((prev) => {
        const idx = SHIELD_NODES.findIndex((n) => n.id === prev);
        return SHIELD_NODES[(idx + 1) % SHIELD_NODES.length].id;
      });
    }, 3200);
    return () => clearInterval(timer);
  }, [autoCycle, reduced]);

  const activeId = hoveredId ?? selectedId;
  const active = SHIELD_NODES.find((n) => n.id === activeId) ?? SHIELD_NODES[0];

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 10,
      ry: (px - 0.5) * 12,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });
    setHoveredId(null);
  };

  return (
    <div className="hero-shield-wrap">
      <div
        className="hero-shield-stage"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          {
            "--rx": `${tilt.rx.toFixed(2)}deg`,
            "--ry": `${tilt.ry.toFixed(2)}deg`,
            "--gx": `${tilt.gx.toFixed(1)}%`,
            "--gy": `${tilt.gy.toFixed(1)}%`,
            "--active-color": active.color,
          } as CSSProperties
        }
      >
        {/* Ambient orbiting rings behind shield */}
        <div className="shield-orbit shield-orbit-outer" aria-hidden="true" />
        <div className="shield-orbit shield-orbit-inner" aria-hidden="true" />
        <div className="shield-glow-backdrop" aria-hidden="true" />

        <div className="hero-shield-tilt">
          <img
            className="hero-shield-img"
            src="/logo-shield.png"
            alt="CODETRACE IQ Interactive AI Agent Provenance Shield"
            width="420"
            height="465"
            draggable={false}
          />

          {/* SVG animated circuit trace overlay */}
          <svg
            className="shield-svg-overlay"
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="glow-pulse" x="-40%" y="-40%" width="180%" height="180%">
                <feGaussianBlur stdDeviation="7" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {SHIELD_NODES.map((node) => {
              const isActive = node.id === activeId;
              return (
                <g key={node.id}>
                  <path
                    d={node.path}
                    fill="none"
                    stroke={node.color}
                    strokeWidth={isActive ? 7 : 3}
                    strokeOpacity={isActive ? 0.92 : 0.25}
                    strokeLinecap="round"
                    filter={isActive ? "url(#glow-pulse)" : undefined}
                    className={`shield-trace${isActive ? " is-active" : ""}`}
                  />
                  {!reduced && (
                    <circle
                      r={isActive ? 11 : 6}
                      fill="#ffffff"
                      filter="url(#glow-pulse)"
                      opacity={isActive ? 1 : 0.55}
                    >
                      <animateMotion
                        dur={isActive ? "1.3s" : "3.2s"}
                        repeatCount="indefinite"
                        path={node.path}
                      />
                    </circle>
                  )}
                </g>
              );
            })}

            {/* Radar sweep circle on magnifying lens */}
            <circle
              cx="500"
              cy="710"
              r="142"
              fill="none"
              stroke={active.color}
              strokeWidth="4"
              strokeDasharray="60 40 12 40"
              opacity="0.7"
              className="shield-lens-ring"
            />
          </svg>

          {/* Interactive clickable hotspots over the 6 icon regions */}
          {SHIELD_NODES.map((node) => {
            const isActive = node.id === activeId;
            return (
              <button
                key={node.id}
                type="button"
                className={`shield-hotspot${isActive ? " is-active" : ""}${
                  node.id === "verify" ? " is-lens" : ""
                }`}
                style={
                  {
                    left: `${node.x}%`,
                    top: `${node.y}%`,
                    "--node-color": node.color,
                  } as CSSProperties
                }
                aria-label={`Inspect ${node.label}`}
                aria-pressed={selectedId === node.id}
                onMouseEnter={() => setHoveredId(node.id)}
                onFocus={() => {
                  setHoveredId(node.id);
                  setAutoCycle(false);
                }}
                onClick={() => {
                  setSelectedId(node.id);
                  setAutoCycle(false);
                }}
              >
                <span className="hotspot-ping" aria-hidden="true" />
                <span className="hotspot-tag">{node.short}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live interactive AI Agent inspector readout */}
      <div
        className="shield-inspector"
        style={{ "--active-color": active.color } as CSSProperties}
        aria-live="polite"
      >
        <div className="shield-inspector-head">
          <span className="live-dot" style={{ background: active.color }} />
          <span className="shield-inspector-status">{active.status}</span>
          <button
            type="button"
            className="mini-toggle"
            onClick={() => setAutoCycle((c) => !c)}
            aria-pressed={autoCycle}
          >
            {autoCycle ? "Pause cycle" : "Auto cycle"}
          </button>
        </div>

        <h2 className="shield-inspector-title">{active.label}</h2>
        <p className="shield-inspector-agent">{active.agent}</p>
        <p className="shield-inspector-desc">{active.detail}</p>

        <div className="shield-node-pills" role="tablist" aria-label="Agent shield modules">
          {SHIELD_NODES.map((node) => (
            <button
              key={node.id}
              type="button"
              role="tab"
              aria-selected={selectedId === node.id}
              className={`shield-pill${selectedId === node.id ? " on" : ""}`}
              style={{ "--node-color": node.color } as CSSProperties}
              onClick={() => {
                setSelectedId(node.id);
                setAutoCycle(false);
              }}
            >
              {node.short}
            </button>
          ))}
        </div>

        <div className="shield-inspector-actions">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onLaunchDemo(active.demoTab)}
          >
            Open in Interactive Demo →
          </button>
          <a className="btn btn-ghost btn-sm" href={active.targetSection}>
            Jump to section
          </a>
        </div>
      </div>
    </div>
  );
}
