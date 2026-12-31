import { Fragment, useEffect, useState } from "react";
import {
  problemRows, pipeline, workflow11, comparison, agents, riskTiers, riskFactors,
  personas, targets, roadmap, gates, lifecycle, exampleJson, lineageDetails,
} from "./data";
import Demo from "./Demo";

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type View = "intro" | "demo";

/* Workshop: hero agent orbs — index into agents[] (Similarity, Risk, Challenge, Verify, Gate) */
const heroAgents = [
  { i: 2, label: "Similarity", cls: "orb-tl" },
  { i: 4, label: "Risk", cls: "orb-tr" },
  { i: 5, label: "Challenge", cls: "orb-ml" },
  { i: 6, label: "Verify", cls: "orb-mr" },
  { i: 9, label: "Release Gate", cls: "orb-bc" },
];

function Header({ view, goSection, goDemo }: { view: View; goSection: (id: string) => void; goDemo: () => void }) {
  const nav: [string, string][] = [
    ["pipeline", "Pipeline"], ["compare", "Traditional vs Agentic"], ["agents", "Agents"],
    ["risk", "Risk"], ["evidence", "Evidence"], ["roadmap", "Roadmap"],
  ];
  return (
    <header className="site-header">
      <button className="brand brand-btn" onClick={() => goSection("top")} aria-label="CODETRACE IQ home">
        <img src="/logo-shield.png" alt="" width="34" height="34" />
        <span>CODETRACE&nbsp;<b>IQ</b></span>
      </button>
      {view === "intro" ? (
        <nav aria-label="Page sections">
          {nav.map(([id, label]) => (
            <button key={id} className="nav-link" onClick={() => goSection(id)}>{label}</button>
          ))}
        </nav>
      ) : (
        <nav aria-label="Demo navigation"><span className="nav-hint">Interactive demo — simulated data</span></nav>
      )}
      {view === "intro"
        ? <button className="btn btn-primary btn-sm" onClick={goDemo}>▶ Run interactive demo</button>
        : <button className="btn btn-primary btn-sm" onClick={() => goSection("top")}>← Introduction</button>}
    </header>
  );
}

function Hero({ onAgent, goDemo }: { onAgent: (i: number) => void; goDemo: () => void }) {
  return (
    <section className="hero" id="top">
      <div className="agent-stage">
        <div className="orbit-ring" aria-hidden="true" />
        <div className="orbit-ring ring-2" aria-hidden="true" />
        {heroAgents.map((o, k) => (
          <button
            key={o.label}
            className={`agent-orb ${o.cls}`}
            style={{ animationDelay: `${k * 0.55}s` }}
            onClick={() => onAgent(o.i)}
            aria-label={`${agents[o.i].name} agent — view in Agents section`}
            title={`${agents[o.i].name}: ${agents[o.i].role}`}
          >
            <span className="orb-core" aria-hidden="true" />
            <span className="orb-label">{o.label}</span>
          </button>
        ))}
        <img className="hero-logo hero-logo-anim" src="/logo-lockup.png" alt="CODETRACE IQ — Know the Origin. Clear the Risk." width="680" height="438" />
      </div>
      <p className="eyebrow">AI-Generated Code · IP &amp; Provenance Intelligence</p>
      <h1>AI code you can <span className="grad-text">trace, defend</span> and release with confidence.</h1>
      <p className="hero-sub">
        CODETRACE IQ traces code origins across AI-assisted development, repositories, prompts and
        developer edits — then preserves evidence and routes material findings to engineering,
        security, compliance and legal reviewers <em>before</em> software ships.
      </p>
      <div className="hero-ctas">
        <button className="btn btn-primary" onClick={goDemo}>▶ Run the interactive demo</button>
        <a className="btn btn-ghost" href="#pipeline">Explore the pipeline ↓</a>
        <a className="btn btn-ghost" href="#compare">Traditional vs Agentic</a>
      </div>
      <ul className="chips" aria-label="Design principles">
        {["Evidence-first", "Privacy by design", "Explainable results", "Human legal judgment", "Developer-friendly", "Fail-safe release controls"].map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>
      <p className="hero-note">
        Tip: the five glowing orbs around the shield are live agents — click one to meet it below.
        CODETRACE IQ supplies traceable technical evidence — it does not determine legal ownership
        or provide legal advice. <a href="#disclaimer">Read the disclaimer</a>
      </p>
    </section>
  );
}

function Problem() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="section" id="problem">
      <p className="eyebrow">The problem · PRD §2</p>
      <h2>AI accelerates delivery. It also creates code nobody can fully explain.</h2>
      <p className="section-sub">
        Dependency scanners check declared packages. They were not built to answer: <em>where did
        this generated fragment come from, what was the model told, and what do we owe?</em> Select a pain point to expand it.
      </p>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Pain points, business impact, and the CODETRACE IQ response. Activate a row to expand.</caption>
          <thead><tr><th scope="col">Pain point</th><th scope="col">Business impact</th><th scope="col">CODETRACE IQ response</th></tr></thead>
          <tbody>
            {problemRows.map((r, i) => (
              <Fragment key={r.pain}>
                <tr className={open === i ? "row-on" : ""}>
                  <td>
                    <button className="row-expand-btn" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>
                      <b>{r.pain}</b> <span aria-hidden="true">{open === i ? "▾" : "▸"}</span>
                    </button>
                  </td>
                  <td>{r.impact}</td><td>{r.response}</td>
                </tr>
                {open === i && (
                  <tr className="detail-row">
                    <td colSpan={3}>
                      <b>Why it bites:</b> {r.impact.toLowerCase()} — and it surfaces late, when fixes are most expensive.
                      &nbsp;<b>Response in practice:</b> {r.response.toLowerCase()}.
                      &nbsp;See it in the <a href="#pipeline">pipeline</a> or <button className="inline-link" onClick={() => { location.hash = "/demo"; }}>run it in the demo</button>.
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Pipeline() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(!reducedMotion());
  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setActive((a) => (a + 1) % pipeline.length), 3400);
    return () => clearInterval(t);
  }, [playing]);
  const s = pipeline[active];
  return (
    <section className="section section-dark" id="pipeline">
      <p className="eyebrow light">The pipeline · PRD §6–§7, Figure 1</p>
      <h2>From prompt to release gate — eight stages, every claim evidenced.</h2>
      <p className="section-sub light">
        Bounded specialist agents work under a deterministic orchestrator. Agents analyse and
        recommend; policy engines and authorised humans decide. Select a stage to inspect it.
      </p>
      <div className="stepper" role="tablist" aria-label="Pipeline stages">
        {pipeline.map((p, i) => (
          <button
            key={p.name} role="tab" aria-selected={i === active} id={`stage-${i}`}
            className={`step-btn${i === active ? " on" : ""}`}
            onClick={() => { setActive(i); setPlaying(false); }}
          >
            <span className="step-num">{i + 1}</span>
            <span className="step-name">{p.name}</span>
            <span className="step-short">{p.short}</span>
          </button>
        ))}
      </div>
      <div className="stage-panel" role="tabpanel" aria-labelledby={`stage-${active}`} key={active}>
        <div>
          <p className="stage-agent">{s.agent}</p>
          <p className="stage-does">{s.does}</p>
        </div>
        <dl>
          <div><dt>Input</dt><dd>{s.input}</dd></div>
          <div><dt>Output / evidence</dt><dd>{s.output}</dd></div>
        </dl>
      </div>
      <div className="stage-controls">
        <button className="btn btn-ghost light-btn" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
          {playing ? "Pause auto-play" : "Play auto-play"}
        </button>
        <span aria-live="polite">Stage {active + 1} of {pipeline.length} — {s.name}</span>
      </div>
      <div className="flow-trail" aria-label="Full end-to-end workflow, eleven steps">
        <h3>The full workflow, step by step</h3>
        <ol>
          {workflow11.map((w) => <li key={w}>{w}</li>)}
        </ol>
      </div>
    </section>
  );
}

function Comparison() {
  const [mode, setMode] = useState<"both" | "trad" | "agent">("both");
  return (
    <section className="section" id="compare">
      <p className="eyebrow">Head-to-head · PRD §2, §5–§8</p>
      <h2>Traditional scanning vs the agentic approach</h2>
      <p className="section-sub">
        Traditional tools answer one question well: <em>what packages are declared?</em> CODETRACE IQ
        answers the harder ones underneath AI-assisted development — origin, evidence, obligation, decision.
      </p>
      <div className="seg" role="group" aria-label="Highlight comparison column">
        {([["both", "Side by side"], ["trad", "Traditional"], ["agent", "Agentic — CODETRACE IQ"]] as const).map(([v, label]) => (
          <button key={v} className={mode === v ? "on" : ""} aria-pressed={mode === v} onClick={() => setMode(v)}>{label}</button>
        ))}
      </div>
      <div className="table-wrap">
        <table className={`compare-table mode-${mode}`}>
          <caption className="sr-only">Traditional approach compared with the CODETRACE IQ agentic approach, row by row</caption>
          <thead>
            <tr><th scope="col">Dimension</th><th scope="col">Traditional approach</th><th scope="col" className="col-agent">CODETRACE IQ — agentic</th></tr>
          </thead>
          <tbody>
            {comparison.map((r) => (
              <tr key={r.dim}>
                <th scope="row">{r.dim}</th><td className="col-trad">{r.trad}</td><td className="col-agent">{r.agent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="callout">
        <b>The difference in one line:</b> traditional tools report packages; CODETRACE IQ produces
        <em> evidence</em> — and a bounded agent team, including a Challenge agent whose job is to
        disprove its own findings, makes sure that evidence survives scrutiny before a human decides.
      </p>
    </section>
  );
}

function Agents({ sel, setSel }: { sel: number; setSel: (i: number) => void }) {
  const a = agents[sel];
  return (
    <section className="section" id="agents">
      <p className="eyebrow">Agentic intelligence · PRD §6</p>
      <h2>Ten bounded agents. Zero permission to freelance.</h2>
      <p className="section-sub">
        Each agent has a typed contract, bounded tools, a timeout and a failure state. None can grant
        itself permissions, change release policy, approve a legal exception, or bypass a human.
      </p>
      <div className="agent-grid" role="tablist" aria-label="Agents">
        {agents.map((x, i) => (
          <button key={x.name} role="tab" aria-selected={i === sel} className={`agent-card${i === sel ? " on" : ""}`} onClick={() => setSel(i)}>
            <span className="agent-idx">{String(i + 1).padStart(2, "0")}</span>
            <b>{x.name}</b>
          </button>
        ))}
      </div>
      <div className="agent-detail" role="tabpanel" key={sel}>
        <div><h3>{a.name} Agent</h3><p>{a.role}</p></div>
        <p className="agent-control"><span>Output / control</span>{a.control}</p>
      </div>
    </section>
  );
}

function Risk() {
  const [sel, setSel] = useState(1);
  const r = riskTiers[sel];
  return (
    <section className="section section-dark" id="risk">
      <p className="eyebrow light">Risk model · PRD §8</p>
      <h2>Five tiers. Uncertainty is shown, never averaged away.</h2>
      <p className="section-sub light">
        Risk is a configurable decision aid — not a legal probability. The factor breakdown stays
        visible; a missing-evidence result is labelled <b>Unknown</b>, never “cleared”.
      </p>
      <div className="risk-btns" role="tablist" aria-label="Risk tiers">
        {riskTiers.map((t, i) => (
          <button key={t.tier} role="tab" aria-selected={i === sel} className={`risk-btn${i === sel ? " on" : ""}`}
            style={{ ["--tier" as string]: t.color }} onClick={() => setSel(i)}>
            <span className="risk-dot" aria-hidden="true" />{t.tier}
          </button>
        ))}
      </div>
      <div className="risk-panel" role="tabpanel" key={sel} style={{ ["--tier" as string]: r.color }}>
        <dl>
          <div><dt>Illustrative trigger</dt><dd>{r.trigger}</dd></div>
          <div><dt>System action</dt><dd>{r.action}</dd></div>
          <div><dt>Human requirement</dt><dd>{r.human}</dd></div>
        </dl>
      </div>
      <h3 className="factors-title">Score factors — always visible separately</h3>
      <ul className="chips light-chips">
        {riskFactors.map((f) => <li key={f}>{f}</li>)}
      </ul>
    </section>
  );
}

function Lineage() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    if (pinned || reducedMotion()) return;
    const t = setInterval(() => setActive((a) => (a + 1) % lineageDetails.length), 2200);
    return () => clearInterval(t);
  }, [pinned]);
  const d = lineageDetails[active];
  return (
    <section className="section" id="lineage">
      <p className="eyebrow">Provenance lineage · PRD §9, §12</p>
      <h2>Every fragment keeps its family tree.</h2>
      <p className="section-sub">
        Generated, copied, edited, refactored and merged code are lineage events — linked to commits,
        authors, parent snippets and transformation evidence. Links are labelled <b>explicit</b> or
        <b> estimated</b>; missing AI metadata is marked missing, never invented. Watch the flow — or click a node to pin it.
      </p>
      <ol className="lineage-flow">
        {lineageDetails.map((n, i) => (
          <li key={n.node}>
            <button className={`lineage-node${i === active ? " on" : ""}`} aria-pressed={i === active}
              onClick={() => { setActive(i); setPinned(true); }}>
              {n.node}
            </button>
            {i < lineageDetails.length - 1 && <span className="lineage-arrow" aria-hidden="true">→</span>}
          </li>
        ))}
      </ol>
      <div className="lineage-detail" key={active} aria-live="polite">
        <b>{d.node}</b> <span className="lineage-kind">{d.kind}</span>
        <p>{d.text}</p>
      </div>
      {pinned && (
        <button className="btn btn-ghost btn-sm" onClick={() => setPinned(false)}>Resume flow animation</button>
      )}
      <div className="lineage-legend">
        <span><i className="lg-solid" /> Explicit — captured event / hash link</span>
        <span><i className="lg-dashed" /> Estimated — inferred with confidence stated</span>
        <span><i className="lg-gap" /> Gap — provenance unavailable, flagged not fabricated</span>
      </div>
    </section>
  );
}

function Evidence() {
  const [tab, setTab] = useState<"json" | "life" | "packet">("json");
  const [copied, setCopied] = useState(false);
  async function copyJson() {
    try {
      await navigator.clipboard.writeText(exampleJson);
      setCopied(true); setTimeout(() => setCopied(false), 2000);
    } catch { setCopied(false); }
  }
  return (
    <section className="section section-dark" id="evidence">
      <p className="eyebrow light">Evidence · PRD §9, FR-12, Appendices A–B</p>
      <h2>Findings you can re-verify, not just read.</h2>
      <div className="seg seg-dark" role="tablist" aria-label="Evidence views">
        {([["json", "Example finding (illustrative)"], ["life", "Finding lifecycle"], ["packet", "Inside an evidence packet"]] as const).map(([v, l]) => (
          <button key={v} role="tab" aria-selected={tab === v} className={tab === v ? "on" : ""} onClick={() => setTab(v)}>{l}</button>
        ))}
      </div>
      {tab === "json" && (
        <div role="tabpanel">
          <p className="tab-note">Illustrative record (PRD Appendix B) — a high match whose license is <em>uncertain</em>, so it routes to legal review instead of being auto-cleared.</p>
          <pre className="code-block"><code>{exampleJson}</code></pre>
          <button className="btn btn-primary btn-sm copy-btn" onClick={copyJson}>{copied ? "Copied ✓" : "Copy example JSON"}</button>
        </div>
      )}
      {tab === "life" && (
        <ol className="lifecycle" role="tabpanel">
          {lifecycle.map((s, i) => <li key={s}><span>{i + 1}</span>{s}</li>)}
        </ol>
      )}
      {tab === "packet" && (
        <ul className="packet-list" role="tabpanel">
          {["Finding + affected files and code ranges", "Source references, corpus snapshot + retrieval timestamps", "Similarity method, match spans and blob hashes", "Model / session metadata (or an explicit “unavailable”)", "License evidence: declared vs inferred, with confidence", "Challenge counter-evidence + verification checklist", "Policy version, reviewer decisions, exception scope + expiry", "Chain-of-custody audit log — exportable as PDF / JSON / CSV"].map((x) => <li key={x}>{x}</li>)}
        </ul>
      )}
    </section>
  );
}

function Personas() {
  const [sel, setSel] = useState(0);
  const p = personas[sel];
  return (
    <section className="section" id="personas">
      <p className="eyebrow">Who uses it · PRD §4</p>
      <h2>One evidence trail, six different jobs.</h2>
      <div className="persona-tabs" role="tablist" aria-label="Personas">
        {personas.map((x, i) => (
          <button key={x.name} role="tab" aria-selected={i === sel} className={i === sel ? "on" : ""} onClick={() => setSel(i)}>{x.name}</button>
        ))}
      </div>
      <div className="persona-panel" role="tabpanel" key={sel}>
        <p><span>Needs</span>{p.need}</p>
        <p><span>Key actions</span>{p.actions}</p>
      </div>
    </section>
  );
}

function Architecture() {
  const layers: [string, string, string, string][] = [
    ["Experience", "Web console · IDE extension · Git PR app · CLI", "Developer-first findings; accessible UI", "Where developers meet findings: fast local/PR feedback, keyboard-first review, WCAG 2.2 AA target (§13)."],
    ["Integration", "GitHub/GitLab/Bitbucket APIs · CI runners · AI-tool adapters", "Least-privilege scopes; provider-neutral contracts", "Connector contracts are provider-neutral; read-only repo scopes by default, every source carries a connector identity + ingestion timestamp (FR-01)."],
    ["Orchestration", "Durable workflow engine · queue · deterministic state machine", "Retries, idempotency, agent budgets, human-in-loop waits", "The orchestrator — not any single agent — owns state. Jobs are resumable and idempotent; human review is a first-class wait state (FR-10)."],
    ["Intelligence", "Similarity service · AST/token engine · license resolver · bounded LLM agents", "Deterministic analysis first; LLMs explain, never sole evidence", "Token fingerprints + AST-aware matching produce the evidence; LLM agents only interpret, challenge and summarise — with typed, validated outputs (FR-04–FR-09)."],
    ["Evidence & storage", "Relational DB · object store · index store · immutable audit store", "Tenant partitioning, encryption, versioned corpora", "Hash-first records with versioned corpus snapshots and policy versions, so any packet can be regenerated reproducibly (FR-12, §9)."],
    ["Policy & gate", "Policy-as-code evaluator · approvals service", "Deterministic decisions; explicit policy version", "Block/warn/allow comes from versioned policy-as-code. Exceptions are scoped, justified, approved and time-limited (FR-11, FR-15)."],
    ["Security", "SSO · RBAC/ABAC · KMS · secrets vault · isolated workers", "Source confidentiality, prompt-injection defences", "Analysis runs in restricted workers with controlled egress; repo content is treated as untrusted input throughout (§11)."],
  ];
  const [sel, setSel] = useState(3);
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
      <p className="eyebrow">Architecture &amp; security · PRD §10–§11</p>
      <h2>Deterministic where it matters. Agents where they help.</h2>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Technical architecture layers — select a row for detail</caption>
          <thead><tr><th scope="col">Layer</th><th scope="col">Components</th><th scope="col">Design notes</th></tr></thead>
          <tbody>
            {layers.map(([l, c, n], i) => (
              <tr key={l} className={sel === i ? "row-on" : ""}>
                <td><button className="row-expand-btn" aria-pressed={sel === i} onClick={() => setSel(i)}><b>{l}</b></button></td>
                <td>{c}</td><td>{n}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="detail-panel" key={sel} aria-live="polite">
        <b>{layers[sel][0]} — in depth</b><p>{layers[sel][3]}</p>
      </div>
      <ul className="guard-list">
        {guards.map((g) => <li key={g}>{g}</li>)}
      </ul>
    </section>
  );
}

function Roadmap() {
  const [selTarget, setSelTarget] = useState(0);
  const [selPhase, setSelPhase] = useState(1);
  return (
    <section className="section" id="roadmap">
      <p className="eyebrow">Targets &amp; delivery · PRD §3, §14</p>
      <h2>Pilot targets — published before they&apos;re claimed.</h2>
      <div className="table-wrap">
        <table>
          <caption className="sr-only">Pilot success targets (targets, not achieved results) — select a metric for its measurement method</caption>
          <thead><tr><th scope="col">Metric</th><th scope="col">Initial pilot target</th><th scope="col">Measurement</th></tr></thead>
          <tbody>
            {targets.map((t, i) => (
              <tr key={t.metric} className={selTarget === i ? "row-on" : ""}>
                <td><button className="row-expand-btn" aria-pressed={selTarget === i} onClick={() => setSelTarget(i)}><b>{t.metric}</b></button></td>
                <td>{t.target}</td><td>{t.measure}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="detail-panel" aria-live="polite">
        <b>{targets[selTarget].metric}</b>
        <p>Target: {targets[selTarget].target}. Measured by {targets[selTarget].measure.toLowerCase()} — reported with known limitations per PRD §15, never as a legal guarantee.</p>
      </div>
      <ol className="roadmap-line">
        {roadmap.map((r, i) => (
          <li key={r.phase} className={selPhase === i ? "on" : ""}>
            <button className="roadmap-btn" aria-pressed={selPhase === i} onClick={() => setSelPhase(i)}>
              <b>{r.phase}</b><span className="when">{r.when}</span>
              <p>{r.scope}</p><p className="exit">Exit: {r.exit}</p>
            </button>
          </li>
        ))}
      </ol>
      <div className="detail-panel" aria-live="polite">
        <b>{roadmap[selPhase].phase} ({roadmap[selPhase].when})</b>
        <p>{roadmap[selPhase].scope}. Exit criterion: {roadmap[selPhase].exit}.</p>
      </div>
    </section>
  );
}

function FinalGate() {
  const [sel, setSel] = useState(0);
  return (
    <section className="section section-dark gate-section" id="gate">
      <p className="eyebrow light">Final Gate · PRD §17</p>
      <h2>Production means eight gates — all of them. Select one.</h2>
      <p className="section-sub light">
        Launch is approved only when every mandatory gate passes, or an accountable owner signs a
        time-bound exception. “No issue detected” ≠ “provenance verified” ≠ “legal clearance granted”.
      </p>
      <ul className="gate-list">
        {gates.map((g, i) => (
          <li key={g.name} className={sel === i ? "on" : ""}>
            <button aria-pressed={sel === i} onClick={() => setSel(i)}>{g.name}</button>
          </li>
        ))}
      </ul>
      <div className="gate-detail" key={sel} aria-live="polite">
        <p><span>Required evidence</span>{gates[sel].evidence}</p>
        <p><span>Owner</span>{gates[sel].owner}</p>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer" id="disclaimer">
      <img src="/logo-shield.png" alt="" width="44" height="44" />
      <p><b>CODETRACE IQ</b> — Know the Origin. Clear the Risk.</p>
      <p className="disclaimer">
        CODETRACE IQ provides technical provenance analysis, similarity indicators, license metadata and
        workflow evidence. Findings are probabilistic and depend on corpus coverage, available metadata
        and detector limitations. The platform does not determine legal authorship, copyright ownership,
        infringement or license compatibility, and does not replace legal counsel. Users remain responsible
        for validating source rights, obligations and release decisions. <em>(PRD Appendix C, abridged)</em>
      </p>
      <p className="footer-small">Introduction page · Stage 1 of the CODETRACE IQ website · All metrics shown are pilot targets from the PRD</p>
    </footer>
  );
}

export default function App() {
  const [view, setView] = useState<View>(() =>
    typeof location !== "undefined" && location.hash.startsWith("#/demo") ? "demo" : "intro");
  const [selAgent, setSelAgent] = useState(5);

  useEffect(() => {
    const onHash = () => setView(location.hash.startsWith("#/demo") ? "demo" : "intro");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const goDemo = () => { location.hash = "/demo"; window.scrollTo({ top: 0 }); };
  const goSection = (id: string) => {
    if (location.hash.startsWith("#/demo")) location.hash = "/";
    setView("intro");
    requestAnimationFrame(() => setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth" });
    }, 60));
  };
  const pickAgent = (i: number) => { setSelAgent(i); goSection("agents"); };

  /* scroll-reveal: sections fade/slide in as they enter the viewport */
  useEffect(() => {
    if (view !== "intro") return;
    const els = document.querySelectorAll<HTMLElement>(".section, .hero > *:not(.agent-stage), .site-footer");
    els.forEach((el) => el.classList.add("reveal"));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.06 });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [view]);

  return (
    <>
      <Header view={view} goSection={goSection} goDemo={goDemo} />
      {view === "demo" ? (
        <main><Demo onBack={() => goSection("top")} /></main>
      ) : (
        <main>
          <Hero onAgent={pickAgent} goDemo={goDemo} />
          <Problem />
          <Pipeline />
          <Comparison />
          <Agents sel={selAgent} setSel={setSelAgent} />
          <Risk />
          <Lineage />
          <Evidence />
          <Personas />
          <Architecture />
          <Roadmap />
          <FinalGate />
        </main>
      )}
      <Footer />
    </>
  );
}
