import { useEffect, useState } from "react";
import { pipeline, type DemoScenario } from "../../data";

export type ReplayEvent = {
  id: string;
  ts: string;
  type: "SCAN" | "AGENT" | "VERIFY" | "POLICY" | "REVIEW" | "GATE";
  actor: string;
  message: string;
  hash: string;
};

export function EvidenceReplay({
  scenario,
  auditLog,
  gateStatus,
  gateColor,
  policyVersion,
}: {
  scenario: DemoScenario;
  auditLog: ReplayEvent[];
  gateStatus: "ALLOW" | "WARN" | "BLOCK";
  gateColor: string;
  policyVersion: number;
}) {
  // Build rich deterministic replay frames combining the 8-stage pipeline run + live audit events
  const frames: ReplayEvent[] = [
    ...scenario.stageLogs.map((msg, i) => ({
      id: `stage-${i + 1}`,
      ts: `T+00:0${i + 1}`,
      type: (i === 5 ? "VERIFY" : i === 7 ? "GATE" : i === 0 ? "SCAN" : "AGENT") as ReplayEvent["type"],
      actor: pipeline[i]?.agent ?? "Orchestrator",
      message: msg,
      hash: `${scenario.blobSha256.slice(i * 2, i * 2 + 8)}`,
    })),
    ...auditLog.slice(-4),
  ];

  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);

  // Reset to frame 0 when scenario changes
  useEffect(() => {
    setIdx(0);
    setPlaying(false);
  }, [scenario.findingId]);

  useEffect(() => {
    if (!playing) return;
    const ms = speed === 2 ? 750 : speed === 0.5 ? 2400 : 1400;
    const timer = setInterval(() => {
      setIdx((prev) => {
        if (prev >= frames.length - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, ms);
    return () => clearInterval(timer);
  }, [playing, speed, frames.length]);

  const current = frames[Math.min(idx, frames.length - 1)];
  const prevFrame = idx > 0 ? frames[idx - 1] : null;
  const pct = frames.length > 1 ? Math.round((idx / (frames.length - 1)) * 100) : 100;

  return (
    <div className="replay-player" role="region" aria-label="Evidence Replay Player">
      <div className="replay-header">
        <div>
          <span className="eyebrow light">Video-Style Audit Playback · Simulated Timeline</span>
          <h3>Evidence Replay — {scenario.findingId}</h3>
        </div>
        <div className="replay-timecode" aria-live="polite">
          <span>FRAME {String(idx + 1).padStart(2, "0")} / {String(frames.length).padStart(2, "0")}</span>
          <strong style={{ color: gateColor }}>{gateStatus}</strong>
        </div>
      </div>

      {/* Animated Replay Stage Viewport */}
      <div className="replay-stage">
        <div className="replay-scanline" aria-hidden="true" />
        <div className="replay-frame-meta">
          <span className={`audit-type type-${current.type.toLowerCase()}`}>
            {current.type}
          </span>
          <strong className="replay-actor">{current.actor}</strong>
          <span className="replay-ts">{current.ts}</span>
        </div>

        <p className="replay-message" key={current.id}>
          {current.message}
        </p>

        <div className="replay-chain">
          <span className="chain-node">
            <small>Prev Hash</small>
            <code>{prevFrame ? prevFrame.hash : "genesis"}</code>
          </span>
          <span className="chain-arrow" aria-hidden="true">→</span>
          <span className="chain-node is-current">
            <small>Current Frame</small>
            <code>{current.hash}</code>
          </span>
          <span className="chain-arrow" aria-hidden="true">→</span>
          <span className="chain-node">
            <small>Policy</small>
            <code>ip-policy-{policyVersion}</code>
          </span>
        </div>
      </div>

      {/* Scrubber Timeline */}
      <div className="replay-scrubber-wrap">
        <input
          type="range"
          min={0}
          max={Math.max(0, frames.length - 1)}
          value={idx}
          onChange={(e) => {
            setPlaying(false);
            setIdx(Number(e.target.value));
          }}
          className="replay-scrubber"
          aria-label="Scrub evidence timeline"
          style={{ background: `linear-gradient(90deg, #12a8e0 ${pct}%, #1f3a56 ${pct}%)` }}
        />
        <div className="replay-dots" aria-hidden="true">
          {frames.map((f, i) => (
            <button
              key={f.id}
              type="button"
              className={`replay-dot${i === idx ? " is-active" : i < idx ? " is-past" : ""}`}
              onClick={() => {
                setPlaying(false);
                setIdx(i);
              }}
              title={`${f.type}: ${f.actor}`}
            />
          ))}
        </div>
      </div>

      {/* Transport Controls */}
      <div className="replay-controls">
        <div className="replay-btn-group">
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setIdx(0);
            }}
            aria-label="Restart replay"
          >
            ↺
          </button>
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setIdx((i) => Math.max(0, i - 1));
            }}
            aria-label="Previous frame"
          >
            ⏮
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              if (idx >= frames.length - 1) setIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? "❚❚ Pause" : idx >= frames.length - 1 ? "▶ Replay" : "▶ Play"}
          </button>
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setIdx((i) => Math.min(frames.length - 1, i + 1));
            }}
            aria-label="Next frame"
          >
            ⏭
          </button>
        </div>

        <div className="replay-speed-group" role="group" aria-label="Playback speed">
          {([0.5, 1, 2] as const).map((s) => (
            <button
              key={s}
              type="button"
              className={`speed-pill${speed === s ? " on" : ""}`}
              onClick={() => setSpeed(s)}
            >
              {s}x
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
