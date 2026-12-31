import { useEffect, useMemo, useState } from "react";
import {
  problemRows,
  principleDetails,
  pipeline,
  workflow11,
  comparison,
  agents,
  riskTiers,
  riskFactors,
  personas,
  targets,
  roadmap,
  gates,
  lifecycle,
  exampleJson,
  architectureLayers,
} from "./data";
import { HeroShield } from "./components/HeroShield";
import { InteractiveLineage } from "./components/InteractiveLineage";
import { Reveal, useReducedMotion, useScrollSpy } from "./components/Reveal";
import { DemoPage, type DemoTab } from "./components/DemoPage";

const NAV_ITEMS = [
  { id: "pipeline", label: "Pipeline" },
  { id: "compare", label: "Traditional vs Agentic" },
  { id: "agents", label: "Agents" },
  { id: "risk", label: "Risk" },
  { id: "lineage", label: "Lineage" },
  { id: "evidence", label: "Evidence" },
  { id: "roadmap", label: "Roadmap" },
];

const HERO_TICKER = [
  "Intake & Context Agent validating PR #418 scope…",
  "Provenance Mapper linking AI session sess_94a2 → commit a1b2c3d4…",
  "Similarity Engine running token + AST fingerprints vs snapshot-2026-12…",
  "Challenge Agent testing common-idiom counter-evidence…",
  "Verification Agent checking SHA-256 hashes (fail-closed guard active)…",
  "Release Gate evaluating deterministic policy ip-policy-7…",
];

function Header({
  view,
  activeSection,
  onNavigateView,
}: {
  view: "overview" | "demo";
  activeSection: string;
  onNavigateView: (v: "overview" | "demo", tab?: DemoTab) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [view]);

  return (
    <header className="site-header">
      <div
        className="scroll-progress-bar"
        style={{ width: `${view === "overview" ? progress : 100}%` }}
        aria-hidden="true"
      />
      <a
        className="brand"
        href="#top"
        aria-label="CODETRACE IQ home"
        onClick={(e) => {
          e.preventDefault();
          onNavigateView("overview");
          window.scrollTo({ top: 0, behavior: "smooth" });
          setMenuOpen(false);
        }}
      >
        <img
          src="/logo-shield.png"
          alt=""
          width="34"
          height="34"
          className="brand-shield"
        />
        <span>
          CODETRACE&nbsp;<b>IQ</b>
        </span>
      </a>

      {view === "overview" && (
        <nav aria-label="Page sections" className={menuOpen ? "is-open" : ""}>
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={activeSection === item.id ? "is-active" : ""}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}

      <div className="header-actions">
        <button
          type="button"
          className={`btn btn-sm ${
            view === "demo" ? "btn-primary" : "btn-demo-pill"
          }`}
          onClick={() => {
            onNavigateView(view === "demo" ? "overview" : "demo", "scan");
            setMenuOpen(false);
          }}
        >
          <span className="live-dot" aria-hidden="true" />
          {view === "demo" ? "Overview" : "Interactive Demo"}
        </button>

        {view === "overview" && (
          <button
            type="button"
            className="menu-toggle"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        )}
      </div>
    </header>
  );
}

function Hero({ onLaunchDemo }: { onLaunchDemo: (tab?: DemoTab) => void }) {
  const reduced = useReducedMotion();
  const [tickerIdx, setTickerIdx] = useState(0);
  const [activePrinciple, setActivePrinciple] = useState<string | null>(
    "Evidence-first"
  );

  useEffect(() => {
    if (reduced) return;
    const t = setInterval(
      () => setTickerIdx((i) => (i + 1) % HERO_TICKER.length),
      3200
    );
    return () => clearInterval(t);
  }, [reduced]);

  const principles = Object.keys(principleDetails);

  return (
    <section className="hero" id="top">
      <div className="hero-ambient-grid" aria-hidden="true" />
      <div className="hero-inner">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="hero-live-ticker" aria-live="polite">
              <span className="live-dot" aria-hidden="true" />
              <span>{HERO_TICKER[tickerIdx]}</span>
            </div>

            <p className="eyebrow">
              AI-Generated Code · IP &amp; Provenance Intelligence
            </p>
            <h1>
              AI code you can <span className="grad-text">trace, defend</span>{" "}
              and release with confidence.
            </h1>
            <p className="hero-sub">
              CODETRACE IQ traces code origins across AI-assisted development,
              repositories, prompts and developer edits — then preserves
              evidence and routes material findings to engineering, security,
              compliance and legal reviewers <em>before</em> software ships.
            </p>

            <div className="hero-ctas">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onLaunchDemo("scan")}
              >
                Launch Interactive Demo →
              </button>
              <a className="btn btn-ghost" href="#pipeline">
                Explore the pipeline ↓
              </a>
            </div>

            <div className="chips-interactive" aria-label="Design principles">
              <ul className="chips chips-left">
                {principles.map((c) => (
                  <li key={c}>
                    <button
                      type="button"
                      className={`chip-btn${activePrinciple === c ? " on" : ""}`}
                      aria-pressed={activePrinciple === c}
                      onClick={() =>
                        setActivePrinciple((cur) => (cur === c ? null : c))
                      }
                    >
                      {c}
                    </button>
                  </li>
                ))}
              </ul>
              {activePrinciple && (
                <p className="principle-detail" aria-live="polite">
                  <strong>{activePrinciple}:</strong>{" "}
                  {principleDetails[activePrinciple]}
                </p>
              )}
            </div>

            <p className="hero-note">
              CODETRACE IQ supplies traceable technical evidence — it does not
              determine legal ownership or provide legal advice.{" "}
              <a href="#disclaimer">Read the disclaimer</a>
            </p>
          </div>

          <HeroShield
            onLaunchDemo={(tab) => onLaunchDemo((tab as DemoTab) ?? "scan")}
          />
        </div>
      </div>
    </section>
  );
}

function Problem({ onLaunchDemo }: { onLaunchDemo: (tab?: DemoTab) => void }) {
  const [selected, setSelected] = useState<number>(0);
  const current = problemRows[selected];

  return (
    <section className="section" id="problem">
      <Reveal>
        <p className="eyebrow">The problem</p>
        <h2>
          AI accelerates delivery. It also creates code nobody can fully explain.
        </h2>
        <p className="section-sub">
          Dependency scanners check declared packages. Select any row below to
          see which bounded agent addresses that pain point and launch it in the
          Interactive Demo.
        </p>

        <div className="table-wrap">
          <table>
            <caption className="sr-only">
              Pain points, business impact, and the CODETRACE IQ response
            </caption>
            <thead>
              <tr>
                <th scope="col">Pain point</th>
                <th scope="col">Business impact</th>
                <th scope="col">CODETRACE IQ response</th>
              </tr>
            </thead>
            <tbody>
              {problemRows.map((r, i) => (
                <tr
                  key={r.pain}
                  className={`interactive-row${selected === i ? " is-selected" : ""}`}
                  onClick={() => setSelected(i)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelected(i);
                    }
                  }}
                >
                  <td>
                    <b>{r.pain}</b>
                  </td>
                  <td>{r.impact}</td>
                  <td>{r.response}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="row-callout" aria-live="polite">
          <div>
            <span className="badge-pill edge-explicit">Mitigating agent</span>
            <strong>{current.agent}</strong> — addresses “{current.pain}”.
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onLaunchDemo(current.demoTab as DemoTab)}
          >
            Try in Demo →
          </button>
        </div>
      </Reveal>
    </section>
  );
}

function Pipeline({ onLaunchDemo }: { onLaunchDemo: (tab?: DemoTab) => void }) {
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(!reduced);

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(
      () => setActive((a) => (a + 1) % pipeline.length),
      3400
    );
    return () => clearInterval(t);
  }, [playing]);

  const s = pipeline[active];

  return (
    <section className="section section-dark" id="pipeline">
      <Reveal>
        <p className="eyebrow light">The pipeline</p>
        <h2>From prompt to release gate — eight stages, every claim evidenced.</h2>
        <p className="section-sub light">
          Bounded specialist agents work under a deterministic orchestrator.
          Agents analyse and recommend; policy engines and authorised humans
          decide. Select any stage or use Previous / Next.
        </p>

        <div className="stepper" role="tablist" aria-label="Pipeline stages">
          {pipeline.map((p, i) => (
            <button
              key={p.name}
              type="button"
              role="tab"
              aria-selected={i === active}
              id={`stage-${i}`}
              className={`step-btn${i === active ? " on" : ""}${
                i < active ? " is-past" : ""
              }`}
              onClick={() => {
                setActive(i);
                setPlaying(false);
              }}
            >
              <span className="step-num">{i < active ? "✓" : i + 1}</span>
              <span className="step-name">{p.name}</span>
              <span className="step-short">{p.short}</span>
              {i === active && playing && (
                <span className="step-progress" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        <div
          className="stage-panel"
          role="tabpanel"
          aria-labelledby={`stage-${active}`}
          key={active}
        >
          <div>
            <p className="stage-agent">{s.agent}</p>
            <p className="stage-does">{s.does}</p>
          </div>
          <dl>
            <div>
              <dt>Input</dt>
              <dd>{s.input}</dd>
            </div>
            <div>
              <dt>Output / evidence</dt>
              <dd>{s.output}</dd>
            </div>
          </dl>
        </div>

        <div className="stage-controls">
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={() => {
              setActive((a) => (a - 1 + pipeline.length) % pipeline.length);
              setPlaying(false);
            }}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={() => setPlaying((p) => !p)}
            aria-pressed={playing}
          >
            {playing ? "Pause auto-play" : "Play auto-play"}
          </button>
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={() => {
              setActive((a) => (a + 1) % pipeline.length);
              setPlaying(false);
            }}
          >
            Next →
          </button>
          <span aria-live="polite">
            Stage {active + 1} of {pipeline.length} — {s.name}
          </span>
          <button
            type="button"
            className="btn btn-primary btn-sm stage-demo-cta"
            onClick={() => onLaunchDemo("scan")}
          >
            Run live in Demo →
          </button>
        </div>

        <div
          className="flow-trail"
          aria-label="Full end-to-end workflow, eleven steps"
        >
          <h3>The full workflow, step by step (synced to active stage)</h3>
          <ol>
            {workflow11.map((w, idx) => {
              const isHighlighted = s.workflowSteps.includes(idx);
              const isCompleted = idx < Math.min(...s.workflowSteps);
              return (
                <li
                  key={w}
                  className={`${isHighlighted ? "is-active" : ""}${
                    isCompleted ? " is-done" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="trail-btn"
                    onClick={() => {
                      const targetIdx = pipeline.findIndex((st) =>
                        st.workflowSteps.includes(idx)
                      );
                      if (targetIdx >= 0) {
                        setActive(targetIdx);
                        setPlaying(false);
                      }
                    }}
                  >
                    {idx + 1}. {w}
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </Reveal>
    </section>
  );
}

function Comparison() {
  const [mode, setMode] = useState<"both" | "trad" | "agent">("both");
  const [selectedRow, setSelectedRow] = useState<number>(0);

  return (
    <section className="section" id="compare">
      <Reveal>
        <p className="eyebrow">Head-to-head</p>
        <h2>Traditional scanning vs the agentic approach</h2>
        <p className="section-sub">
          Filter columns or click any row to inspect a concrete micro-scenario
          showing how CODETRACE IQ differs in practice.
        </p>

        <div className="seg" role="group" aria-label="Highlight comparison column">
          {(
            [
              ["both", "Side by side"],
              ["trad", "Traditional"],
              ["agent", "Agentic — CODETRACE IQ"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              className={mode === v ? "on" : ""}
              aria-pressed={mode === v}
              onClick={() => setMode(v)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className={`compare-table mode-${mode}`}>
            <caption className="sr-only">
              Traditional approach compared with the CODETRACE IQ agentic
              approach, row by row
            </caption>
            <thead>
              <tr>
                <th scope="col">Dimension</th>
                <th scope="col">Traditional approach</th>
                <th scope="col" className="col-agent">
                  CODETRACE IQ — agentic
                </th>
              </tr>
            </thead>
            <tbody>
              {comparison.map((r, i) => (
                <tr
                  key={r.dim}
                  className={`interactive-row${
                    selectedRow === i ? " is-selected" : ""
                  }`}
                  onClick={() => setSelectedRow(i)}
                >
                  <th scope="row">{r.dim}</th>
                  <td className="col-trad">{r.trad}</td>
                  <td className="col-agent">{r.agent}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="callout" aria-live="polite">
          <b>Example — {comparison[selectedRow].dim}:</b>{" "}
          {comparison[selectedRow].scenario}
        </p>
      </Reveal>
    </section>
  );
}

function Agents() {
  const [sel, setSel] = useState(5); // Challenge — the differentiator
  const a = agents[sel];

  return (
    <section className="section" id="agents">
      <Reveal>
        <p className="eyebrow">Agentic intelligence</p>
        <h2>Ten bounded agents. Zero permission to freelance.</h2>
        <p className="section-sub">
          Each agent has a typed contract, bounded tools, a timeout and a
          fail-safe state. None can grant itself permissions, change release
          policy, approve a legal exception, or bypass a human.
        </p>

        <div className="agent-grid" role="tablist" aria-label="Agents">
          {agents.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={i === sel}
              className={`agent-card${i === sel ? " on" : ""}`}
              onClick={() => setSel(i)}
            >
              <span className="agent-card-top">
                <span className="agent-idx">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {i === sel && <span className="live-dot" aria-hidden="true" />}
              </span>
              <b>{x.name}</b>
              <span className="agent-timeout">{x.timeout} budget</span>
            </button>
          ))}
        </div>

        <div className="agent-detail" role="tabpanel" key={sel}>
          <div>
            <h3>{a.name} Agent</h3>
            <p>{a.role}</p>
            <div className="agent-contract-chips">
              <span>Tools: {a.tools}</span>
              <span>Timeout: {a.timeout}</span>
              <span>On failure: {a.failure}</span>
            </div>
            <div className="agent-nav">
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSel((s) => (s - 1 + agents.length) % agents.length)}
              >
                ← Prev agent
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSel((s) => (s + 1) % agents.length)}
              >
                Hands off to: {agents[(sel + 1) % agents.length].name} →
              </button>
            </div>
          </div>
          <p className="agent-control">
            <span>Output / control</span>
            {a.control}
          </p>
        </div>
      </Reveal>
    </section>
  );
}

function Risk() {
  const [sel, setSel] = useState(1);
  const [simSim, setSimSim] = useState<"high" | "medium" | "low">("high");
  const [simLicense, setSimLicense] = useState<"clear" | "uncertain" | "missing">("uncertain");
  const [simEvidence, setSimEvidence] = useState<"complete" | "incomplete">("complete");

  const simulatedTier = useMemo(() => {
    if (simEvidence === "incomplete") return riskTiers[4]; // Unknown
    if (simSim === "high" && simLicense === "missing") return riskTiers[0]; // Critical
    if (simSim === "high" && simLicense === "uncertain") return riskTiers[1]; // High
    if (simSim === "medium" || simLicense === "uncertain") return riskTiers[2]; // Medium
    return riskTiers[3]; // Low
  }, [simSim, simLicense, simEvidence]);

  const r = riskTiers[sel];

  return (
    <section className="section section-dark" id="risk">
      <Reveal>
        <p className="eyebrow light">Risk model</p>
        <h2>Five tiers. Uncertainty is shown, never averaged away.</h2>
        <p className="section-sub light">
          Risk is a configurable decision aid — not a legal probability. Inspect
          each tier or adjust the live factor simulator below.
        </p>

        <div className="risk-btns" role="tablist" aria-label="Risk tiers">
          {riskTiers.map((t, i) => (
            <button
              key={t.tier}
              type="button"
              role="tab"
              aria-selected={i === sel}
              className={`risk-btn${i === sel ? " on" : ""}`}
              style={{ ["--tier" as string]: t.color }}
              onClick={() => setSel(i)}
            >
              <span className="risk-dot" aria-hidden="true" />
              {t.tier}
            </button>
          ))}
        </div>

        <div
          className="risk-panel"
          role="tabpanel"
          key={sel}
          style={{ ["--tier" as string]: r.color }}
        >
          <dl>
            <div>
              <dt>Illustrative trigger</dt>
              <dd>{r.trigger}</dd>
            </div>
            <div>
              <dt>System action</dt>
              <dd>{r.action}</dd>
            </div>
            <div>
              <dt>Human requirement</dt>
              <dd>{r.human}</dd>
            </div>
          </dl>
        </div>

        {/* Interactive Risk Factor Simulator */}
        <div className="risk-sim">
          <div className="risk-sim-controls">
            <h3>Live Factor Simulator</h3>
            <label>
              Similarity strength
              <select
                value={simSim}
                onChange={(e) => setSimSim(e.target.value as typeof simSim)}
              >
                <option value="high">High (≥ 0.85 AST/token)</option>
                <option value="medium">Medium (0.60–0.84)</option>
                <option value="low">Low / idiom</option>
              </select>
            </label>
            <label>
              License evidence
              <select
                value={simLicense}
                onChange={(e) =>
                  setSimLicense(e.target.value as typeof simLicense)
                }
              >
                <option value="clear">Declared &amp; permitted</option>
                <option value="uncertain">Inferred / uncertain</option>
                <option value="missing">Prohibited / incompatible</option>
              </select>
            </label>
            <label>
              Evidence completeness
              <select
                value={simEvidence}
                onChange={(e) =>
                  setSimEvidence(e.target.value as typeof simEvidence)
                }
              >
                <option value="complete">Complete &amp; verified</option>
                <option value="incomplete">Incomplete / corpus down</option>
              </select>
            </label>
          </div>
          <div
            className="risk-sim-output"
            style={{ ["--tier" as string]: simulatedTier.color }}
            aria-live="polite"
          >
            <span className="eyebrow light">Simulated tier (illustrative)</span>
            <div className="sim-tier-value">{simulatedTier.tier}</div>
            <p>{simulatedTier.action}</p>
          </div>
        </div>

        <h3 className="factors-title">
          Score factors — always visible separately
        </h3>
        <ul className="chips light-chips">
          {riskFactors.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function Lineage() {
  return (
    <section className="section" id="lineage">
      <Reveal>
        <p className="eyebrow">Provenance lineage</p>
        <h2>Every fragment keeps its family tree.</h2>
        <p className="section-sub">
          Filter edge types or click any node to inspect its illustrative hash,
          timestamp, actor, and confidence. Missing AI metadata is marked as a
          gap — never fabricated.
        </p>
        <InteractiveLineage />
      </Reveal>
    </section>
  );
}

function Evidence({ onLaunchDemo }: { onLaunchDemo: (tab?: DemoTab) => void }) {
  const [tab, setTab] = useState<"json" | "life" | "packet">("json");
  const [copied, setCopied] = useState(false);
  const [verified, setVerified] = useState(false);
  const [lifeStep, setLifeStep] = useState(4);

  const packetItems = [
    ["Finding + affected files and code ranges", "Verified"],
    ["Source references, corpus snapshot + retrieval timestamps", "Verified"],
    ["Similarity method, match spans and blob hashes", "Verified"],
    ["Model / session metadata (or an explicit “unavailable”)", "Captured"],
    ["License evidence: declared vs inferred, with confidence", "Uncertain"],
    ["Challenge counter-evidence + verification checklist", "Passed"],
    ["Policy version, reviewer decisions, exception scope + expiry", "Pending"],
    ["Chain-of-custody audit log — exportable as PDF / JSON / CSV", "Immutable"],
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(exampleJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="section section-dark" id="evidence">
      <Reveal>
        <p className="eyebrow light">Evidence</p>
        <h2>Findings you can re-verify, not just read.</h2>
        <div className="seg seg-dark" role="tablist" aria-label="Evidence views">
          {(
            [
              ["json", "Example finding (illustrative)"],
              ["life", "Finding lifecycle"],
              ["packet", "Inside an evidence packet"],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              role="tab"
              aria-selected={tab === v}
              className={tab === v ? "on" : ""}
              onClick={() => setTab(v)}
            >
              {l}
            </button>
          ))}
        </div>

        {tab === "json" && (
          <div role="tabpanel">
            <div className="evidence-toolbar">
              <p className="tab-note">
                Illustrative record — a high match whose
                license is <em>uncertain</em>, so it routes to legal review
                instead of being auto-cleared.
              </p>
              <div className="evidence-btns">
                <button
                  type="button"
                  className="btn btn-ghost light-btn btn-sm"
                  onClick={() => setVerified(true)}
                >
                  {verified ? "✓ Hash Verified" : "Re-verify Hash"}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost light-btn btn-sm"
                  onClick={handleCopy}
                >
                  {copied ? "✓ Copied" : "Copy JSON"}
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onLaunchDemo("evidence")}
                >
                  Live Packet Builder →
                </button>
              </div>
            </div>
            <pre className="code-block">
              <code>{exampleJson}</code>
            </pre>
          </div>
        )}

        {tab === "life" && (
          <div role="tabpanel">
            <div className="life-controls">
              <span aria-live="polite">
                Current state: <strong>{lifecycle[lifeStep]}</strong> ({lifeStep + 1}/
                {lifecycle.length})
              </span>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() =>
                  setLifeStep((s) => (s + 1) % lifecycle.length)
                }
              >
                Advance state →
              </button>
            </div>
            <ol className="lifecycle">
              {lifecycle.map((s, i) => (
                <li
                  key={s}
                  className={`${i === lifeStep ? "is-current" : ""}${
                    i < lifeStep ? " is-done" : ""
                  }`}
                  onClick={() => setLifeStep(i)}
                >
                  <span>{i < lifeStep ? "✓" : i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        )}

        {tab === "packet" && (
          <ul className="packet-list" role="tabpanel">
            {packetItems.map(([x, status]) => (
              <li key={x}>
                <span>{x}</span>
                <em className="packet-status">{status}</em>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </section>
  );
}

function Personas({
  onLaunchDemoPersona,
}: {
  onLaunchDemoPersona: (personaIdx: number) => void;
}) {
  const [sel, setSel] = useState(0);
  const p = personas[sel];

  return (
    <section className="section" id="personas">
      <Reveal>
        <p className="eyebrow">Who uses it</p>
        <h2>One evidence trail, six different jobs.</h2>
        <div className="persona-tabs" role="tablist" aria-label="Personas">
          {personas.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={i === sel}
              className={i === sel ? "on" : ""}
              onClick={() => setSel(i)}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div className="persona-panel" role="tabpanel" key={sel}>
          <div>
            <p>
              <span>Needs</span>
              {p.need}
            </p>
            <p style={{ marginTop: "0.9rem" }}>
              <span>Primary surface</span>
              {p.focusView}
            </p>
          </div>
          <div>
            <p>
              <span>Key actions</span>
              {p.actions}
            </p>
            <p style={{ marginTop: "0.9rem" }}>
              <span>Sample alert</span>
              {p.sampleAlert}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              style={{ marginTop: "1rem" }}
              onClick={() => onLaunchDemoPersona(sel)}
            >
              Open as {p.name} in Demo →
            </button>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Architecture() {
  const [selLayer, setSelLayer] = useState(3); // Intelligence
  const current = architectureLayers[selLayer];
  const guards = [
    "Encryption in transit and at rest; customer-managed keys available",
    "Hash-first: full snippets retained only when policy + consent allow",
    "Strict tenant isolation — code, prompts and findings never cross tenants",
    "Repo content treated as untrusted input (prompt-injection defence)",
    "Read-only scan scopes; review ≠ release-override permission",
    "No training on customer data by default; provider transparency + opt-out",
    "Signed/versioned policy, corpus snapshots and detector versions",
  ];

  return (
    <section className="section" id="architecture">
      <Reveal>
        <p className="eyebrow">Architecture &amp; security</p>
        <h2>Deterministic where it matters. Agents where they help.</h2>
        <p className="section-sub">
          Select any architecture layer to inspect its trust boundary and
          fail-safe mode.
        </p>

        <div className="arch-interactive">
          <div className="arch-stack" role="tablist" aria-label="Architecture layers">
            {architectureLayers.map((l, i) => (
              <button
                key={l.layer}
                type="button"
                role="tab"
                aria-selected={selLayer === i}
                className={`arch-layer-btn${selLayer === i ? " on" : ""}`}
                onClick={() => setSelLayer(i)}
              >
                <span className="arch-idx">{i + 1}</span>
                <strong>{l.layer}</strong>
                <small>{l.components}</small>
              </button>
            ))}
          </div>

          <div className="arch-detail" role="tabpanel" aria-live="polite">
            <p className="eyebrow">Layer {selLayer + 1} of {architectureLayers.length}</p>
            <h3>{current.layer}</h3>
            <dl>
              <div>
                <dt>Components</dt>
                <dd>{current.components}</dd>
              </div>
              <div>
                <dt>Design notes</dt>
                <dd>{current.notes}</dd>
              </div>
              <div>
                <dt>Trust boundary</dt>
                <dd>{current.trustBoundary}</dd>
              </div>
              <div>
                <dt>Failure mode</dt>
                <dd>{current.failureMode}</dd>
              </div>
            </dl>
          </div>
        </div>

        <ul className="guard-list">
          {guards.map((g) => (
            <li key={g}>{g}</li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}

function Roadmap() {
  const [selPhase, setSelPhase] = useState(1);

  return (
    <section className="section" id="roadmap">
      <Reveal>
        <p className="eyebrow">Targets &amp; delivery</p>
        <h2>Pilot targets — published before they&apos;re claimed.</h2>
        <div className="table-wrap">
          <table>
            <caption className="sr-only">
              Pilot success targets (targets, not achieved results)
            </caption>
            <thead>
              <tr>
                <th scope="col">Metric</th>
                <th scope="col">Initial pilot target</th>
                <th scope="col">Target bar</th>
                <th scope="col">Measurement</th>
              </tr>
            </thead>
            <tbody>
              {targets.map((t) => (
                <tr key={t.metric}>
                  <td>
                    <b>{t.metric}</b>
                  </td>
                  <td>{t.target}</td>
                  <td>
                    <div className="target-bar" aria-hidden="true">
                      <span style={{ width: `${t.pct}%` }} />
                    </div>
                  </td>
                  <td>{t.measure}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <ol className="roadmap-line">
          {roadmap.map((r, i) => (
            <li
              key={r.phase}
              className={selPhase === i ? "is-selected" : ""}
              onClick={() => setSelPhase(i)}
            >
              <b>{r.phase}</b>
              <span className="when">{r.when}</span>
              <p>{r.scope}</p>
              <p className="exit">Exit: {r.exit}</p>
              {selPhase === i && (
                <ul className="deliverables">
                  {r.deliverables.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}

function FinalGate() {
  const [states, setStates] = useState<("pass" | "exception" | "pending")[]>(
    () => gates.map((_, i) => (i < 5 ? "pass" : "pending"))
  );

  const cycleGate = (idx: number) => {
    setStates((prev) =>
      prev.map((s, i) => {
        if (i !== idx) return s;
        return s === "pass" ? "exception" : s === "exception" ? "pending" : "pass";
      })
    );
  };

  const pendingCount = states.filter((s) => s === "pending").length;
  const exceptionCount = states.filter((s) => s === "exception").length;
  const verdict =
    pendingCount > 0
      ? `BLOCKED — ${pendingCount} mandatory gate${pendingCount > 1 ? "s" : ""} pending`
      : exceptionCount > 0
      ? `CONDITIONAL — ${exceptionCount} signed time-bound exception${exceptionCount > 1 ? "s" : ""}`
      : "READY FOR PILOT — all 8 gates passed";

  return (
    <section className="section section-dark gate-section" id="gate">
      <Reveal>
        <p className="eyebrow light">Final Gate</p>
        <h2>Production means eight gates — all of them.</h2>
        <p className="section-sub light">
          Click any gate below to toggle <strong>Pass → Exception → Pending</strong>.
          “No issue detected” ≠ “provenance verified” ≠ “legal clearance granted”.
        </p>

        <ul className="gate-list">
          {gates.map((g, i) => {
            const st = states[i];
            return (
              <li key={g}>
                <button
                  type="button"
                  className={`gate-btn is-${st}`}
                  onClick={() => cycleGate(i)}
                >
                  <span className="gate-icon">
                    {st === "pass" ? "✓" : st === "exception" ? "!" : "○"}
                  </span>
                  <span className="gate-name">{g}</span>
                  <span className="gate-state">{st}</span>
                </button>
              </li>
            );
          })}
        </ul>

        <div
          className={`final-verdict is-${
            pendingCount > 0 ? "blocked" : exceptionCount > 0 ? "cond" : "ready"
          }`}
          aria-live="polite"
        >
          <strong>Deterministic Verdict:</strong> {verdict}
        </div>
      </Reveal>
    </section>
  );
}

function Footer({ onLaunchDemo }: { onLaunchDemo: (tab?: DemoTab) => void }) {
  return (
    <footer className="site-footer" id="disclaimer">
      <img src="/logo-shield.png" alt="" width="44" height="44" />
      <p>
        <b>CODETRACE IQ</b> — Know the Origin. Clear the Risk.
      </p>
      <p className="disclaimer">
        CODETRACE IQ provides technical provenance analysis, similarity
        indicators, license metadata and workflow evidence. Findings are
        probabilistic and depend on corpus coverage, available metadata and
        detector limitations. The platform does not determine legal authorship,
        copyright ownership, infringement or license compatibility, and does not
        replace legal counsel. Users remain responsible for validating source
        rights, obligations and release decisions.
      </p>
      <button
        type="button"
        className="btn btn-primary btn-sm"
        onClick={() => onLaunchDemo("scan")}
        style={{ marginBottom: "1rem" }}
      >
        Open Interactive Demo →
      </button>
      <p className="footer-small">
        CODETRACE IQ — Interactive Showcase &amp; Demo · Metrics shown are initial pilot targets
      </p>
    </footer>
  );
}

const SECTION_IDS = NAV_ITEMS.map((n) => n.id);

export default function App() {
  const [view, setView] = useState<"overview" | "demo">(() =>
    window.location.hash.startsWith("#demo") ? "demo" : "overview"
  );
  const [demoTab, setDemoTab] = useState<DemoTab>("scan");
  const [demoPersona, setDemoPersona] = useState<number>(0);

  const activeSection = useScrollSpy(SECTION_IDS);

  useEffect(() => {
    const syncHash = () => {
      const h = window.location.hash;
      if (h.startsWith("#demo")) {
        setView("demo");
        const parts = h.split("/");
        if (parts[1]) setDemoTab(parts[1] as DemoTab);
      } else {
        setView("overview");
      }
    };
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);

  const navigateView = (v: "overview" | "demo", tab?: DemoTab) => {
    if (v === "demo") {
      const t = tab ?? "scan";
      setDemoTab(t);
      setView("demo");
      window.location.hash = `demo/${t}`;
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setView("overview");
      window.location.hash = "";
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const launchDemoPersona = (personaIdx: number) => {
    setDemoPersona(personaIdx);
    navigateView("demo", "review");
  };

  return (
    <>
      <Header
        view={view}
        activeSection={activeSection}
        onNavigateView={navigateView}
      />

      {view === "demo" ? (
        <main>
          <DemoPage
            initialTab={demoTab}
            initialPersona={demoPersona}
            onBackOverview={() => navigateView("overview")}
          />
        </main>
      ) : (
        <main>
          <Hero onLaunchDemo={(tab) => navigateView("demo", tab)} />
          <Problem onLaunchDemo={(tab) => navigateView("demo", tab)} />
          <Pipeline onLaunchDemo={(tab) => navigateView("demo", tab)} />
          <Comparison />
          <Agents />
          <Risk />
          <Lineage />
          <Evidence onLaunchDemo={(tab) => navigateView("demo", tab)} />
          <Personas onLaunchDemoPersona={launchDemoPersona} />
          <Architecture />
          <Roadmap />
          <FinalGate />
        </main>
      )}

      {view === "overview" && (
        <Footer onLaunchDemo={(tab) => navigateView("demo", tab)} />
      )}
    </>
  );
}
