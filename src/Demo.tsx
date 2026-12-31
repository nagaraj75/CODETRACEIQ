import { useEffect, useRef, useState } from "react";

/* Interactive demo: a working in-browser state machine over SAMPLE data.
   Labelled simulated throughout — no repo is contacted, no real scan occurs. */

type Tier = "Critical" | "High" | "Medium" | "Low";
interface Finding {
  id: string; file: string; range: string; title: string;
  source: string; method: string; sim: number;
  license: string; licenseType: string; licenseConf: string;
  tier: Tier; factors: string[];
  challenge: string | null; verify: string | null; status: string;
}

const seedFindings = (): Finding[] => [
  {
    id: "CTIQ-DEMO-001", file: "src/parser.ts", range: "120–158",
    title: "Strong token+AST match against approved corpus source-42",
    source: "corpus://approved-index/source-42 · snapshot-2026-12", method: "token+AST", sim: 0.91,
    license: "UNKNOWN_OR_REVIEW", licenseType: "inferred", licenseConf: "low",
    tier: "High", factors: ["strong_match", "uncertain_license", "distribution_target"],
    challenge: null, verify: null, status: "Detected",
  },
  {
    id: "CTIQ-DEMO-002", file: "src/payment/retry.ts", range: "44–81",
    title: "Near-duplicate of a copyleft-licensed payments helper",
    source: "corpus://approved-index/payments-lib · snapshot-2026-12", method: "token+AST", sim: 0.87,
    license: "GPL-3.0 (candidate)", licenseType: "declared", licenseConf: "high",
    tier: "Critical", factors: ["strong_match", "restrictive_license_candidate", "distribution_target"],
    challenge: null, verify: null, status: "Detected",
  },
  {
    id: "CTIQ-DEMO-003", file: "src/utils/logger.ts", range: "12–19",
    title: "Similarity flag on a common logging idiom",
    source: "corpus://approved-index/std-lib-patterns · snapshot-2026-12", method: "exact-token", sim: 0.42,
    license: "MIT (candidate)", licenseType: "declared", licenseConf: "high",
    tier: "Low", factors: ["weak_similarity", "common_idiom"],
    challenge: null, verify: null, status: "Detected",
  },
];

const challengeText: Record<string, string> = {
  "CTIQ-DEMO-001": "Partially upheld — structure matches beyond boilerplate, but the license evidence is inferred and weak. Recommend legal/OSPO review; do not auto-clear.",
  "CTIQ-DEMO-002": "Upheld — no common-idiom explanation found; edits preserve the matched structure. Recommend remediation or license review before distribution.",
  "CTIQ-DEMO-003": "Likely false positive — 8-line logging idiom appears in 40+ public projects. Recommend marking false-positive with rationale.",
};
const verifyText: Record<string, string> = {
  "CTIQ-DEMO-001": "Passed — hash, span and corpus-version checks consistent (policy ip-policy-7).",
  "CTIQ-DEMO-002": "Passed — source link resolves, span/hash consistent, scan manifest complete.",
  "CTIQ-DEMO-003": "Coverage gap — corpus snapshot for std-lib-patterns is stale; evidence marked incomplete, finding NOT treated as cleared.",
};

const stages = ["Ingest", "Trace", "Identify", "Assess", "Challenge", "Verify", "Review", "Gate"];
const stageLog = [
  "Manifest validated · connector identity + scope recorded",
  "Provenance edges linked (2 explicit · 1 estimated · 0 invented)",
  "Fingerprints compared against approved corpus snapshot-2026-12",
  "Risk tiers scored with factor breakdowns",
  "Findings queued for challenge (run Challenge per finding below)",
  "Verification checks queued (run Verify per finding below)",
  "Review routing ready — OSPO/legal queue for Critical/High",
  "Gate policy armed — evaluate after dispositions",
];
const toolCoverage: Record<string, { cov: string; note: string }> = {
  "IDE extension (full events)": { cov: "92%", note: "Model, session, prompt-hash and accepted-output captured explicitly." },
  "AI CLI adapter": { cov: "78%", note: "Model + timestamp captured; prompt reference partial — flagged as estimated." },
  "Git PR only (no AI metadata)": { cov: "35%", note: "No AI session data available — provenance shown as a gap, never fabricated." },
};
const dispositions = ["Remediate", "Attribute", "License review", "False positive", "Exception requested"];
const resolved = ["Remediate", "Attribute", "False positive", "Exception granted"];

export default function Demo({ onBack }: { onBack: () => void }) {
  const [repo, setRepo] = useState("org/product-service");
  const [branch, setBranch] = useState("feat/ai-parser");
  const [tool, setTool] = useState("IDE extension (full events)");
  const [corpus, setCorpus] = useState("Approved internal + public index (snapshot-2026-12)");
  const [phase, setPhase] = useState<"idle" | "scanning" | "done">("idle");
  const [stageIdx, setStageIdx] = useState(-1);
  const [findings, setFindings] = useState<Finding[]>(seedFindings());
  const [audit, setAudit] = useState<{ t: string; msg: string }[]>([]);
  const [policy, setPolicy] = useState("block-high");
  const [gate, setGate] = useState<string | null>(null);
  const [approver, setApprover] = useState("");
  const [justification, setJustification] = useState("");
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  const log = (msg: string) =>
    setAudit((a) => [{ t: new Date().toLocaleTimeString(), msg }, ...a].slice(0, 30));

  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);

  function runScan() {
    setFindings(seedFindings()); setGate(null); setPhase("scanning"); setStageIdx(0);
    log(`Scan started · ${repo} @ ${branch} · tool: ${tool}`);
    timer.current = window.setInterval(() => {
      setStageIdx((i) => {
        if (i >= stages.length - 1) {
          if (timer.current) window.clearInterval(timer.current);
          setPhase("done"); log("Scan complete · 3 findings · evidence manifest sealed");
          return i;
        }
        return i + 1;
      });
    }, 620);
  }

  function act(id: string, patch: Partial<Finding>, msg: string) {
    setFindings((fs) => fs.map((f) => (f.id === id ? { ...f, ...patch } : f)));
    log(`${id} — ${msg}`);
  }

  function evaluateGate() {
    const blocking = findings.filter(
      (f) => !resolved.includes(f.status) &&
        (policy === "block-high" ? f.tier === "Critical" || f.tier === "High" : f.tier === "Critical")
    );
    const result =
      unresolvedMsg(blocking, policy);
    setGate(result); log(`Release gate evaluated (${policy}) → ${firstLine(result)}`);
  }
  function unresolvedMsg(blocking: Finding[], p: string) {
    if (p === "warn") return "WARN — policy is warn-only: gate allows release, but open findings stay tracked with owners and due dates.";
    if (blocking.length === 0) return "ALLOW — no unresolved findings at the gated tiers under this policy. Decision + policy version recorded.";
    return `BLOCK — ${blocking.length} unresolved finding(s) at gated tiers: ${blocking.map((f) => `${f.id} (${f.tier})`).join(", ")}. Resolve, or record a scoped exception below.`;
  }
  function firstLine(s: string) { return s.split(" — ")[0]; }

  function grantException() {
    if (!approver.trim() || !justification.trim()) { log("Exception denied — approver and justification are required"); return; }
    setFindings((fs) => fs.map((f) =>
      (f.tier === "Critical" || f.tier === "High") && !resolved.includes(f.status)
        ? { ...f, status: "Exception granted" } : f));
    setGate(`BLOCK → ALLOW WITH EXCEPTION — scoped exception approved by ${approver.trim()} with justification recorded. Expires in 14 days; post-release follow-up required. This is a demo record, not a legal clearance.`);
    log(`Scoped exception granted by ${approver.trim()} · expires in 14 days · justification stored`);
  }

  function download(name: string, content: string, type: string) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a"); a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url); log(`Evidence exported · ${name}`);
  }
  const packet = () => JSON.stringify({
    demo: "CODETRACE IQ interactive demo — simulated sample data, not a real scan",
    config: { repo, branch, tool, corpus, provenanceCoverage: toolCoverage[tool].cov },
    findings, gateDecision: gate, auditTrail: audit,
  }, null, 2);
  const csv = () => [
    "finding_id,file,range,tier,license,similarity,status,challenge,verification",
    ...findings.map((f) => [f.id, f.file, f.range, f.tier, f.license, f.sim, f.status, f.challenge ? "done" : "pending", f.verify ?? "pending"].join(",")),
  ].join("\n");

  const cov = toolCoverage[tool];
  const unresolved = findings.filter((f) => !resolved.includes(f.status)).length;

  return (
    <section className="section demo-page">
      <button className="btn btn-ghost btn-sm demo-back" onClick={onBack}>← Back to introduction</button>
      <p className="eyebrow">Interactive demo · PRD §5–§11</p>
      <h2>Run the whole flow yourself.</h2>
      <p className="demo-banner" role="note">
        <b>Simulated demo.</b> The corpus and findings below are sample data built into this page — no
        repository is contacted and no real scan occurs. Every action you take (challenge, verify,
        disposition, gate, exception, export) really updates the state and audit log on this page.
      </p>

      <div className="demo-card">
        <h3>1 · Configure a scan</h3>
        <div className="demo-form">
          <label>Repository<select value={repo} onChange={(e) => setRepo(e.target.value)}>
            <option>org/product-service</option><option>org/payments-api</option><option>org/web-frontend</option>
          </select></label>
          <label>Branch / PR<select value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option>feat/ai-parser</option><option>main</option><option>fix/retry-logic</option>
          </select></label>
          <label>AI tool source<select value={tool} onChange={(e) => setTool(e.target.value)}>
            {Object.keys(toolCoverage).map((t) => <option key={t}>{t}</option>)}
          </select></label>
          <label>Corpus<select value={corpus} onChange={(e) => setCorpus(e.target.value)}>
            <option>Approved internal + public index (snapshot-2026-12)</option>
            <option>Internal repositories only</option>
          </select></label>
        </div>
        <p className="demo-note">Provenance coverage with this source: <b>{cov.cov}</b> — {cov.note}</p>
        <button className="btn btn-primary" onClick={runScan} disabled={phase === "scanning"}>
          {phase === "scanning" ? "Scanning…" : phase === "done" ? "Re-run scan" : "Run scan"}
        </button>
      </div>

      {(phase !== "idle") && (
        <div className="demo-card" aria-live="polite">
          <h3>2 · Scan progress — the 8-stage pipeline, live</h3>
          <ol className="demo-stages">
            {stages.map((s, i) => (
              <li key={s} className={i < stageIdx || phase === "done" ? "done" : i === stageIdx ? "active" : ""}>
                <span>{i < stageIdx || phase === "done" ? "✓" : i + 1}</span>{s}
              </li>
            ))}
          </ol>
          <ul className="demo-log">
            {stages.slice(0, (phase === "done" ? stages.length : stageIdx + 1)).map((s, i) => (
              <li key={s}><b>{s}:</b> {stageLog[i]}</li>
            ))}
          </ul>
        </div>
      )}

      {phase === "done" && (
        <>
          <div className="demo-metrics" aria-label="Demo metrics derived from current state">
            <div><b>{findings.length}</b><span>findings</span></div>
            <div><b>{findings.filter((f) => f.tier === "Critical").length}</b><span>critical</span></div>
            <div><b>{unresolved}</b><span>unresolved</span></div>
            <div><b>{findings.filter((f) => f.challenge).length}/3</b><span>challenged</span></div>
            <div><b>{findings.filter((f) => f.verify).length}/3</b><span>verified</span></div>
            <div><b>{cov.cov}</b><span>provenance coverage</span></div>
          </div>

          <h3 className="demo-h">3 · Findings — challenge, verify, disposition</h3>
          <div className="demo-findings">
            {findings.map((f) => (
              <article className="finding-card" key={f.id} style={{ ["--tier" as string]: { Critical: "#dc2626", High: "#ea580c", Medium: "#d97706", Low: "#16a34a" }[f.tier] }}>
                <header>
                  <span className="tier-badge">{f.tier}</span>
                  <span className="finding-id">{f.id}</span>
                  <span className={`status-pill${resolved.includes(f.status) ? " ok" : ""}`}>{f.status}</span>
                </header>
                <p className="finding-title">{f.title}</p>
                <dl className="finding-meta">
                  <div><dt>Location</dt><dd>{f.file}:{f.range}</dd></div>
                  <div><dt>Match</dt><dd>{f.method} · similarity {f.sim} · {f.source}</dd></div>
                  <div><dt>License evidence</dt><dd>{f.license} ({f.licenseType}, confidence {f.licenseConf})</dd></div>
                  <div><dt>Risk factors</dt><dd>{f.factors.join(" · ")}</dd></div>
                </dl>
                {f.challenge && <p className="agent-result challenge"><b>Challenge Agent:</b> {f.challenge}</p>}
                {f.verify && <p className="agent-result verify"><b>Verification Agent:</b> {f.verify}</p>}
                <div className="finding-actions">
                  <button className="btn btn-ghost btn-sm" disabled={!!f.challenge}
                    onClick={() => act(f.id, { challenge: challengeText[f.id] }, "Challenge Agent ran")}>
                    {f.challenge ? "Challenged ✓" : "Run Challenge Agent"}
                  </button>
                  <button className="btn btn-ghost btn-sm" disabled={!!f.verify}
                    onClick={() => act(f.id, { verify: verifyText[f.id] }, "Verification Agent ran")}>
                    {f.verify ? "Verified ✓" : "Run Verification Agent"}
                  </button>
                </div>
                <div className="dispositions" role="group" aria-label={`Disposition for ${f.id}`}>
                  {dispositions.map((d) => (
                    <button key={d} className={f.status === d || f.status.startsWith(d) ? "on" : ""}
                      onClick={() => act(f.id, { status: d }, `Disposition recorded: ${d}`)}>{d}</button>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <div className="demo-card">
            <h3>4 · Release gate — deterministic policy, not an agent’s opinion</h3>
            <label className="gate-policy">Policy
              <select value={policy} onChange={(e) => setPolicy(e.target.value)}>
                <option value="warn">Warn-only (never block)</option>
                <option value="block-high">Block Critical + High</option>
                <option value="block-critical">Block Critical only</option>
              </select>
            </label>
            <button className="btn btn-primary" onClick={evaluateGate}>Evaluate release gate</button>
            {gate && <p className={`gate-result${gate.startsWith("BLOCK —") ? " blocked" : gate.startsWith("WARN") ? " warned" : ""}`} aria-live="polite">{gate}</p>}
            <div className="exception-form">
              <h4>Scoped exception (requires an authorised approver)</h4>
              <label>Approver<input value={approver} onChange={(e) => setApprover(e.target.value)} placeholder="e.g. OSPO lead (name)" /></label>
              <label>Justification<input value={justification} onChange={(e) => setJustification(e.target.value)} placeholder="Why is this exception safe, and for how long?" /></label>
              <button className="btn btn-ghost btn-sm" onClick={grantException}>Grant scoped exception (14 days)</button>
            </div>
          </div>

          <div className="demo-two-col">
            <div className="demo-card">
              <h3>5 · Evidence packet</h3>
              <p className="demo-note">Exports reflect the live demo state — findings, dispositions, gate decision and audit trail.</p>
              <div className="finding-actions">
                <button className="btn btn-primary btn-sm" onClick={() => download("codetrace-demo-evidence.json", packet(), "application/json")}>Download JSON packet</button>
                <button className="btn btn-ghost btn-sm" onClick={() => download("codetrace-demo-findings.csv", csv(), "text/csv")}>Download CSV</button>
                <button className="btn btn-ghost btn-sm" onClick={async () => {
                  try { await navigator.clipboard.writeText(packet()); setCopied(true); setTimeout(() => setCopied(false), 2000); }
                  catch { log("Clipboard unavailable in this browser context"); }
                }}>{copied ? "Copied ✓" : "Copy packet JSON"}</button>
              </div>
            </div>
            <div className="demo-card">
              <h3>Audit log <span className="demo-note">(append-only, this session)</span></h3>
              <ul className="audit-list">
                {audit.length === 0 && <li>No actions yet.</li>}
                {audit.map((a, i) => <li key={i}><time>{a.t}</time> {a.msg}</li>)}
              </ul>
            </div>
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => { setFindings(seedFindings()); setGate(null); setPhase("idle"); setStageIdx(-1); log("Demo reset to seed findings"); }}>
            Reset demo
          </button>
        </>
      )}
    </section>
  );
}
