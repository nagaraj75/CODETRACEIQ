import { useEffect, useRef, useState, type CSSProperties } from "react";
import { pipeline, agents, type DemoScenario } from "../../data";

/** Crisp monochrome pixel-art portraits (white circle + black pixel glyph art) inspired by the crew-carousel reference. */
const AGENT_AVATARS: string[][] = [
  // 0: Intake & Context — Cap + headphones
  [
    "....XXXXXX......",
    "...XXXXXXXX.....",
    "..XX.XXXX.XX....",
    "..XXXXXXXXXX....",
    ".X.X......X.X...",
    ".X.X.X..X.X.X...",
    ".X.X......X.X...",
    "...X..XX..X.....",
    "...XX....XX.....",
    "....XXXXXX......",
    "..XXXXXXXXXX....",
    ".XX..XXXX..XX...",
    ".X...XXXX...X...",
  ],
  // 1: Provenance Mapper — Curly hair + mustache
  [
    "...X.X.X.X.X....",
    "..XXXXXXXXXXX...",
    ".XXXXXXXXXXXXX..",
    ".XX..XXXX..XX...",
    "..X.X....X.X....",
    "..X........X....",
    "..X..XXXX..X....",
    "..X.XX..XX.X....",
    "...XX....XX.....",
    "....XXXXXX......",
    "..XXX.XX.XXX....",
    ".XX...XX...XX...",
    ".X....XX....X...",
  ],
  // 2: Similarity + License — Long hair + glasses
  [
    "....XXXXXX......",
    "...XXXXXXXX.....",
    "..XX......XX....",
    "..X.XXXXXX.X....",
    "..X.X.XX.X.X....",
    "..X.XXXXXX.X....",
    ".XX........XX...",
    ".XX..XXXX..XX...",
    ".XX.XX..XX.XX...",
    ".XXX.XXXX.XXX...",
    "..XXXXXXXXXX....",
    ".XX..XXXX..XX...",
    ".X...XXXX...X...",
  ],
  // 3: IP Risk Analyst — Swept hair + beard
  [
    "...XXXXXXXX.....",
    "..XX.XXXXX.X....",
    "..X........X....",
    "..X..X..X..X....",
    "..X........X....",
    "..X...XX...X....",
    "..XXXXXXXXXX....",
    "..XXXXXXXXXX....",
    "...XXXXXXXX.....",
    "....XXXXXX......",
    "..XXX.XX.XXX....",
    ".XX..XXXX..XX...",
    ".X...XXXX...X...",
  ],
  // 4: Challenge Agent — Eyepatch + beard (adversarial vibe!)
  [
    "...XXXXXXXX.....",
    "..XXXXXXXXXX....",
    "..X..XXXXXX.....",
    "..X.X.XXXX.X....",
    "..X...XXXX.X....",
    "..X........X....",
    "..XXXXXXXXXX....",
    "..XX.XXXX.XX....",
    "...XXXXXXXX.....",
    "....XXXXXX......",
    "..XXX.XX.XXX....",
    ".XX...XX...XX...",
    ".X...XXXX...X...",
  ],
  // 5: Verification Agent — Neat hair + monocle/glasses
  [
    "....XXXXXX......",
    "...XXXXXXXX.....",
    "..X.XXXXXX.X....",
    "..X.XX..XX.X....",
    "..X.XX..XX.X....",
    "..X..X..X..X....",
    "..X........X....",
    "..X..XXXX..X....",
    "...XX....XX.....",
    "....XXXXXX......",
    "..XX.XXXX.XX....",
    ".XX..XXXX..XX...",
    ".X...XXXX...X...",
  ],
  // 6: Legal Review Orchestrator — Shoulder-length wavy hair
  [
    "...XXXXXXXX.....",
    "..XX.XXXX.XX....",
    ".XX........XX...",
    ".XX.X....X.XX...",
    ".XX........XX...",
    ".XX...XX...XX...",
    ".XX..XXXX..XX...",
    ".XXX.X..X.XXX...",
    ".XXXX....XXXX...",
    "...XXXXXXXX.....",
    "..XXX.XX.XXX....",
    ".XX..XXXX..XX...",
    ".X...XXXX...X...",
  ],
  // 7: Release Gate — Short cropped hair + stern visor
  [
    "...XXXXXXXX.....",
    "..XXXXXXXXXX....",
    "..XXXXXXXXXX....",
    "..X.XXXXXX.X....",
    "..X.XXXXXX.X....",
    "..X........X....",
    "..X..XXXX..X....",
    "...XX.XX.XX.....",
    "....XXXXXX......",
    "...XXXXXXXX.....",
    "..XX.XXXX.XX....",
    ".XX..XXXX..XX...",
    ".X...XXXX...X...",
  ],
];

const AGENT_STATUS_COPY: {
  idle: string;
  running: string;
  done: string;
  warn: string;
  failed: string;
}[] = [
  { idle: "Just chilling", running: "Validating PR...", done: "Manifest ready", warn: "Scope warning", failed: "Rejected scope" },
  { idle: "Stretching", running: "Mapping lineage...", done: "Graph linked", warn: "Gap marked", failed: "Link broken" },
  { idle: "Waiting for handoff", running: "Scanning AST...", done: "Matches indexed", warn: "Uncertain lic.", failed: "Corpus down" },
  { idle: "Sipping coffee", running: "Scoring factors...", done: "Tier classified", warn: "High exposure", failed: "Risk blocked" },
  { idle: "Waiting to debate", running: "Executing challenge...", done: "Claims tested", warn: "Open question", failed: "Disputed!" },
  { idle: "Calibrating hashes", running: "Verifying evidence...", done: "Hashes verified", warn: "Partial cover", failed: "Failed closed!" },
  { idle: "Waiting for packet", running: "Routing review...", done: "Queued for human", warn: "Legal needed", failed: "Escalated" },
  { idle: "Standing by gate", running: "Evaluating policy...", done: "Gate allowed", warn: "Hold / warn", failed: "Gate blocked" },
];

function PixelAvatar({ index, isRunning }: { index: number; isRunning: boolean }) {
  const grid = AGENT_AVATARS[index % AGENT_AVATARS.length];
  return (
    <div className={`crew-avatar${isRunning ? " is-working" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 16 13" shapeRendering="crispEdges">
        {grid.map((row, y) =>
          row.split("").map((cell, x) =>
            cell === "X" ? (
              <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#0b0f14" />
            ) : null
          )
        )}
      </svg>
    </div>
  );
}

export function AgentFactory({
  scenario,
  currentStage,
  scanning,
  speed,
  scanRuns,
  verificationPassed,
  gateStatus,
  gateColor,
  onSelectStage,
  onRunScan,
  onToggleSpeed,
  onStepNext,
}: {
  scenario: DemoScenario;
  currentStage: number;
  scanning: boolean;
  speed: 1 | 2;
  scanRuns: number;
  verificationPassed: boolean;
  gateStatus: "ALLOW" | "WARN" | "BLOCK";
  gateColor: string;
  onSelectStage: (idx: number) => void;
  onRunScan: () => void;
  onToggleSpeed: () => void;
  onStepNext: () => void;
}) {
  const [inspectedIdx, setInspectedIdx] = useState<number>(currentStage);
  const railRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [cursorStyle, setCursorStyle] = useState<{ left: number; width: number }>({
    left: 35,
    width: 158,
  });

  const activeInspect = scanning ? currentStage : inspectedIdx;
  const stage = pipeline[activeInspect] ?? pipeline[0];
  const agentMeta = agents[activeInspect] ?? agents[0];

  // Auto-scroll and glide the active cursor to whichever sub-agent is running / active
  useEffect(() => {
    const syncCursor = () => {
      const activeCard = cardRefs.current[currentStage];
      if (!activeCard) return;
      setCursorStyle({
        left: activeCard.offsetLeft,
        width: activeCard.offsetWidth,
      });
    };

    syncCursor();

    const activeCard = cardRefs.current[currentStage];
    if (activeCard) {
      activeCard.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }

    const rail = railRef.current;
    if (!rail || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(syncCursor);
    ro.observe(rail);
    window.addEventListener("resize", syncCursor);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", syncCursor);
    };
  }, [currentStage, scanning]);

  const handleCrewKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const next = (currentStage + delta + pipeline.length) % pipeline.length;
    setInspectedIdx(next);
    onSelectStage(next);
    cardRefs.current[next]?.focus();
  };

  const getStationState = (idx: number) => {
    if (idx === 5 && !verificationPassed) return "failed";
    if (idx === 7 && !scanning && currentStage === 7) {
      return gateStatus === "BLOCK" ? "failed" : gateStatus === "WARN" ? "warn" : "done";
    }
    if (scanning && idx === currentStage) return "running";
    if (idx < currentStage || (!scanning && idx <= currentStage)) return "done";
    return "idle";
  };

  const scrollRail = (dir: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 240, behavior: "smooth" });
  };

  const progressPct = Math.round(((currentStage + 1) / pipeline.length) * 100);

  return (
    <div className="crew-factory-wrap">
      {/* Compact Header & Controls */}
      <div className="factory-toolbar">
        <div className="factory-title-block">
          <div className="factory-eyebrow">
            <span className={`live-dot${scanning ? " is-fast" : ""}`} />
            <span>Agent Crew · Run #{scanRuns}</span>
          </div>
          <h2>{scenario.title}</h2>
          <p className="muted-light">
            Artifact <code>{scenario.filePath}</code> ({scenario.range}) ·{" "}
            <code>{scenario.findingId}</code> · click any agent card to inspect their contract
          </p>
        </div>

        <div className="factory-controls">
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={onRunScan}
            disabled={scanning}
          >
            {scanning ? "◌ Running…" : "▶ Run Crew"}
          </button>
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={onStepNext}
            disabled={scanning}
          >
            Step →
          </button>
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={onToggleSpeed}
          >
            {speed}x speed
          </button>
        </div>
      </div>

      {/* Subtle Progress Track */}
      <div className="crew-progress-wrap" aria-label={`Pipeline progress ${progressPct}%`}>
        <div className="crew-progress-track">
          <div
            className="crew-progress-fill"
            style={{ width: `${progressPct}%`, background: gateColor }}
          />
        </div>
        <div className="conveyor-meta">
          <span>
            Active: <strong>{currentStage + 1}/8 {pipeline[currentStage].name}</strong>
          </span>
          <span>
            Gate verdict: <strong style={{ color: gateColor }}>{gateStatus}</strong>
          </span>
        </div>
      </div>

      {/* Reference-Inspired Horizontal Agent Crew Carousel */}
      <div className="crew-carousel-shell">
        <button
          type="button"
          className="crew-scroll-btn is-left"
          aria-label="Scroll agents left"
          onClick={() => scrollRail(-1)}
        >
          ‹
        </button>

        <div
          className="crew-rail"
          ref={railRef}
          role="tablist"
          aria-label="Agent crew stations"
          onKeyDown={handleCrewKeyDown}
        >
          {/* Gliding active sub-agent cursor indicator */}
          <div
            className={`crew-cursor${scanning ? " is-running" : ""}`}
            style={{
              transform: `translateX(${cursorStyle.left}px)`,
              width: `${cursorStyle.width}px`,
            }}
            aria-hidden="true"
          >
            <span className="crew-cursor-pointer">
              {scanning ? "▼ RUNNING" : "▼ ACTIVE"}
            </span>
          </div>

          {pipeline.map((st, idx) => {
            const state = getStationState(idx);
            const isSelected = activeInspect === idx;
            const copy = AGENT_STATUS_COPY[idx] ?? AGENT_STATUS_COPY[0];
            const statusText = copy[state];

            return (
              <button
                key={st.name}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`crew-card st-${state}${isSelected ? " is-selected" : ""}`}
                style={{ ["--card-accent" as string]: state === "failed" ? "#f87171" : state === "warn" ? "#fbbf24" : state === "running" ? "#7dd3fc" : "#e5e7eb" } as CSSProperties}
                onClick={() => {
                  setInspectedIdx(idx);
                  onSelectStage(idx);
                }}
              >
                <div className="crew-card-top">
                  <PixelAvatar index={idx} isRunning={state === "running"} />
                  <span className={`crew-state-dot dot-${state}`} aria-hidden="true" />
                </div>
                <strong className="crew-name">{st.name}</strong>
                <span className="crew-status" title={statusText}>
                  {statusText}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className="crew-scroll-btn is-right"
          aria-label="Scroll agents right"
          onClick={() => scrollRail(1)}
        >
          ›
        </button>
      </div>

      {/* Focused Agent Inspector Dock */}
      <div className="station-inspector" aria-live="polite">
        <div className="station-inspector-main">
          <div className="inspector-head">
            <span className="inspector-pill">Agent {activeInspect + 1}/8</span>
            <h3>
              {stage.name} — {stage.agent}
            </h3>
          </div>
          <p className="inspector-does">{stage.does}</p>
          <p className="inspector-log">
            <strong>Latest output:</strong>{" "}
            {scenario.stageLogs[activeInspect] ?? stage.output}
          </p>
        </div>
        <dl className="station-inspector-meta">
          <div>
            <dt>Tools</dt>
            <dd>{agentMeta.tools}</dd>
          </div>
          <div>
            <dt>Timeout budget</dt>
            <dd>{agentMeta.timeout}</dd>
          </div>
          <div>
            <dt>Fail-safe rule</dt>
            <dd>{agentMeta.failure}</dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
