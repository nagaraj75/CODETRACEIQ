import { useEffect, useMemo, useRef, useState } from "react";
import {
  DEMO_SCENARIOS,
  pipeline,
  personas,
  type DemoScenario,
  type DemoScenarioId,
} from "../data";
import { InteractiveLineage } from "./InteractiveLineage";
import { AgentFactory } from "./demo/AgentFactory";
import { IntakeSources } from "./demo/IntakeSources";
import { EvidenceReplay } from "./demo/EvidenceReplay";

export type DemoTab =
  | "scan"
  | "diff"
  | "challenge"
  | "review"
  | "policy"
  | "evidence";

type AuditEvent = {
  id: string;
  ts: string;
  type: "SCAN" | "AGENT" | "VERIFY" | "POLICY" | "REVIEW" | "GATE";
  actor: string;
  message: string;
  hash: string;
};

type DispositionRecord = {
  action:
    | "Accept"
    | "Remediate"
    | "Attribute"
    | "License Review"
    | "False Positive"
    | "Exception";
  note: string;
  reviewer: string;
  expiry?: string;
  ts: string;
};

type PolicyConfig = {
  blockCritical: boolean;
  blockHighUncertain: boolean;
  failClosedUnknown: boolean;
  requireChallenge: boolean;
  maxExceptionDays: number;
};

function shortHash(seed: string): string {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const DEMO_TABS: { id: DemoTab; label: string; icon: string }[] = [
  { id: "scan", label: "Live Scan", icon: "⚡" },
  { id: "diff", label: "Code & Lineage", icon: "⌘" },
  { id: "challenge", label: "Challenge & Verify", icon: "⚖" },
  { id: "review", label: "Review Queue", icon: "👤" },
  { id: "policy", label: "Policy & Gate", icon: "⛨" },
  { id: "evidence", label: "Replay & Evidence", icon: "▶" },
];

export function DemoPage({
  initialTab = "scan",
  initialPersona = 0,
  onBackOverview,
}: {
  initialTab?: DemoTab;
  initialPersona?: number;
  onBackOverview: () => void;
}) {
  const [tab, setTab] = useState<DemoTab>(initialTab);
  const [scenarioId, setScenarioId] = useState<DemoScenarioId>("parser");
  const [customScenario, setCustomScenario] = useState<DemoScenario | null>(null);
  const [customLabel, setCustomLabel] = useState<string | null>(null);
  const [activePersona, setActivePersona] = useState<number>(initialPersona);

  // Sync when parent passes a new deep-link tab or persona
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  useEffect(() => {
    setActivePersona(initialPersona);
  }, [initialPersona]);

  const scenario =
    customScenario ??
    DEMO_SCENARIOS.find((s) => s.id === scenarioId) ??
    DEMO_SCENARIOS[0];

  // Live 8-stage orchestrator state
  const [currentStage, setCurrentStage] = useState<number>(7); // start completed so user immediately sees rich output
  const [scanning, setScanning] = useState<boolean>(false);
  const [speed, setSpeed] = useState<1 | 2>(1);
  const [scanRuns, setScanRuns] = useState<number>(1);
  const logRef = useRef<HTMLDivElement>(null);

  // Challenge & Verification state
  const [breakHash, setBreakHash] = useState<boolean>(false);
  const [missingCorpus, setMissingCorpus] = useState<boolean>(false);
  const [challengeOverrides, setChallengeOverrides] = useState<
    Record<string, boolean>
  >({});

const STORAGE_KEY = "codetraceiq_demo_state_v1";

function loadSavedState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return (parsed[key] as T) ?? fallback;
  } catch {
    return fallback;
  }
}

const DEFAULT_POLICY: PolicyConfig = {
  blockCritical: true,
  blockHighUncertain: true,
  failClosedUnknown: true,
  requireChallenge: true,
  maxExceptionDays: 30,
};

function createInitialAudit(): AuditEvent[] {
  return [
    {
      id: "evt-1001",
      ts: new Date().toISOString().slice(11, 19) + " UTC",
      type: "SCAN",
      actor: "PR Webhook (org/product-service)",
      message: "Demo session initialized with 3 illustrative scenarios.",
      hash: shortHash("init-1001"),
    },
    {
      id: "evt-1002",
      ts: new Date().toISOString().slice(11, 19) + " UTC",
      type: "GATE",
      actor: "Policy Evaluator (ip-policy-7)",
      message: "Initial evaluation for CTIQ-2026-000184: HOLD pending human disposition.",
      hash: shortHash("init-1002"),
    },
  ];
}

  // Policy-as-Code state (persisted locally)
  const [policyVersion, setPolicyVersion] = useState<number>(() =>
    loadSavedState("policyVersion", 7)
  );
  const [policy, setPolicy] = useState<PolicyConfig>(() =>
    loadSavedState("policy", DEFAULT_POLICY)
  );

  // Review dispositions per scenario (persisted locally)
  const [dispositions, setDispositions] = useState<
    Record<string, DispositionRecord>
  >(() => loadSavedState("dispositions", {}));
  const [dispAction, setDispAction] =
    useState<DispositionRecord["action"]>("License Review");
  const [dispNote, setDispNote] = useState<string>("");
  const [dispExpiry, setDispExpiry] = useState<string>("2027-01-30");
  const [copied, setCopied] = useState<boolean>(false);

  // Audit log (append-only, persisted locally)
  const [auditFilter, setAuditFilter] = useState<string>("ALL");
  const [auditLog, setAuditLog] = useState<AuditEvent[]>(() =>
    loadSavedState("auditLog", createInitialAudit())
  );

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ policyVersion, policy, dispositions, auditLog })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [policyVersion, policy, dispositions, auditLog]);

  const resetDemo = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setCustomScenario(null);
    setCustomLabel(null);
    setScenarioId("parser");
    setBreakHash(false);
    setMissingCorpus(false);
    setPolicy(DEFAULT_POLICY);
    setPolicyVersion(7);
    setDispositions({});
    setAuditLog(createInitialAudit());
    setCurrentStage(pipeline.length - 1);
    setScanning(false);
    setScanRuns(1);
  };

  const appendAudit = (
    type: AuditEvent["type"],
    actor: string,
    message: string
  ) => {
    setAuditLog((prev) => {
      const nextId = `evt-${1001 + prev.length}`;
      const prevHash = prev[prev.length - 1]?.hash ?? "genesis";
      return [
        ...prev,
        {
          id: nextId,
          ts: new Date().toISOString().slice(11, 19) + " UTC",
          type,
          actor,
          message,
          hash: shortHash(`${prevHash}|${nextId}|${message}`),
        },
      ];
    });
  };

  // Auto-advance scan orchestrator when scanning
  useEffect(() => {
    if (!scanning) return;
    const ms = speed === 2 ? 420 : 880;
    const timer = setInterval(() => {
      setCurrentStage((prev) => {
        const next = prev + 1;
        if (next >= pipeline.length) {
          setScanning(false);
          appendAudit(
            "SCAN",
            "Deterministic Orchestrator",
            `Completed 8-stage scan #${scanRuns} for ${scenario.findingId} (${scenario.filePath}).`
          );
          return pipeline.length - 1;
        }
        appendAudit(
          "AGENT",
          pipeline[next].agent,
          `Stage ${next + 1}/8 (${pipeline[next].name}) executed for ${scenario.findingId}.`
        );
        return next;
      });
    }, ms);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scanning, speed, scenario.findingId, scenario.filePath, scanRuns]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [currentStage, scanning]);

  const startScan = (id?: DemoScenarioId) => {
    const targetId = id ?? scenarioId;
    if (id && id !== scenarioId) {
      setScenarioId(id);
      setBreakHash(false);
      setMissingCorpus(false);
    }
    setScanRuns((r) => r + 1);
    setCurrentStage(0);
    setScanning(true);
    const target = DEMO_SCENARIOS.find((s) => s.id === targetId) ?? scenario;
    appendAudit(
      "SCAN",
      personas[activePersona].name,
      `Triggered live agentic scan for ${target.findingId} (${target.pr}).`
    );
  };

  const verificationChecks = useMemo(() => {
    const hashOk = !breakHash;
    const corpusOk = !missingCorpus && scenario.id !== "missing";
    const metaOk = scenario.metadataAvailable;
    const policyOk = true;
    const spansOk = scenario.codeLines.some((l) => l.flagged);
    return [
      {
        label: "Blob SHA-256 hash matches artifact",
        ok: hashOk,
        detail: hashOk
          ? `Verified ${scenario.blobSha256.slice(0, 14)}…`
          : "MISMATCH — tampered or stale blob hash detected",
      },
      {
        label: "Approved corpus snapshot pinned",
        ok: corpusOk,
        detail: corpusOk
          ? `Snapshot ${scenario.corpusVersion} reachable`
          : "UNAVAILABLE — corpus index unreachable or incomplete",
      },
      {
        label: "AI session / prompt metadata",
        ok: metaOk,
        detail: metaOk
          ? `${scenario.aiTool}`
          : "MISSING — flagged explicitly, never fabricated",
      },
      {
        label: "Exact match spans validated",
        ok: spansOk,
        detail: `Lines ${scenario.range} verified in ${scenario.filePath}`,
      },
      {
        label: "Policy bundle version pinned",
        ok: policyOk,
        detail: `Deterministic ruleset ip-policy-${policyVersion}`,
      },
    ];
  }, [breakHash, missingCorpus, scenario, policyVersion]);

  const verificationPassed = verificationChecks
    .slice(0, 2)
    .every((c) => c.ok);

  // Compute deterministic release gate outcome
  const gateDecision = useMemo(() => {
    const disp = dispositions[scenario.findingId];
    const reasons: string[] = [];

    if (!verificationPassed) {
      reasons.push("VERIFICATION_FAILED_CLOSED");
      return { status: "BLOCK" as const, color: "#f87171", reasons };
    }
    if (scenario.baseRisk === "Unknown" && policy.failClosedUnknown) {
      if (disp?.action === "Exception" || disp?.action === "Accept") {
        reasons.push(`EXCEPTION_APPROVED_BY_${disp.reviewer.toUpperCase().replace(/\s+/g, "_")}`);
        return { status: "WARN" as const, color: "#fbbf24", reasons };
      }
      reasons.push("UNKNOWN_COVERAGE_GAP_FAIL_CLOSED");
      return { status: "BLOCK" as const, color: "#f87171", reasons };
    }
    if (scenario.baseRisk === "Critical" && policy.blockCritical) {
      if (disp?.action === "Exception") {
        reasons.push("TIME_BOUND_EXCEPTION_RECORDED");
        return { status: "WARN" as const, color: "#fbbf24", reasons };
      }
      reasons.push("CRITICAL_RISK_POLICY_BLOCK");
      return { status: "BLOCK" as const, color: "#f87171", reasons };
    }
    if (
      scenario.baseRisk === "High" &&
      scenario.licenseConfidence === "low" &&
      policy.blockHighUncertain
    ) {
      if (
        disp?.action === "False Positive" ||
        disp?.action === "Attribute" ||
        disp?.action === "Remediate"
      ) {
        reasons.push(`DISPOSITION_${disp.action.toUpperCase().replace(/\s+/g, "_")}`);
        return { status: "ALLOW" as const, color: "#4ade80", reasons };
      }
      if (disp?.action === "Exception") {
        reasons.push(`EXCEPTION_EXPIRES_${disp.expiry ?? "TBD"}`);
        return { status: "WARN" as const, color: "#fbbf24", reasons };
      }
      reasons.push("HIGH_MATCH_UNCERTAIN_LICENSE_HOLD");
      return { status: "BLOCK" as const, color: "#f87171", reasons };
    }
    if (policy.requireChallenge && currentStage < 4) {
      reasons.push("AWAITING_CHALLENGE_AGENT");
      return { status: "WARN" as const, color: "#fbbf24", reasons };
    }
    reasons.push(
      scenario.baseRisk === "Low"
        ? "LOW_RISK_CHALLENGE_CONFIRMED_IDIOM"
        : "POLICY_THRESHOLDS_SATISFIED"
    );
    return { status: "ALLOW" as const, color: "#4ade80", reasons };
  }, [dispositions, policy, scenario, verificationPassed, currentStage]);

  const togglePolicy = (key: keyof Omit<PolicyConfig, "maxExceptionDays">) => {
    setPolicy((prev) => {
      const nextVal = !prev[key];
      const nextVer = policyVersion + 1;
      setPolicyVersion(nextVer);
      appendAudit(
        "POLICY",
        personas[activePersona].name,
        `Updated policy ip-policy-${nextVer}: ${key} = ${String(nextVal)}.`
      );
      return { ...prev, [key]: nextVal };
    });
  };

  const recordDisposition = () => {
    const reviewer = personas[activePersona].name;
    const rec: DispositionRecord = {
      action: dispAction,
      note:
        dispNote.trim() ||
        `Reviewed by ${reviewer} under ip-policy-${policyVersion}.`,
      reviewer,
      expiry: dispAction === "Exception" ? dispExpiry : undefined,
      ts: new Date().toISOString(),
    };
    setDispositions((prev) => ({ ...prev, [scenario.findingId]: rec }));
    appendAudit(
      "REVIEW",
      reviewer,
      `Recorded disposition "${dispAction}" on ${scenario.findingId}${
        rec.expiry ? ` (expires ${rec.expiry})` : ""
      }.`
    );
    setDispNote("");
  };

  const liveEvidenceJson = useMemo(() => {
    const disp = dispositions[scenario.findingId];
    return JSON.stringify(
      {
        illustrative_demo: true,
        finding_id: scenario.findingId,
        repository: scenario.repo,
        commit: scenario.commit,
        pr: scenario.pr,
        artifact: {
          path: scenario.filePath,
          range: scenario.range,
          blob_sha256: breakHash ? "MISMATCH_SIMULATED" : scenario.blobSha256,
        },
        match: {
          source_ref: missingCorpus ? "corpus://unavailable" : scenario.sourceRef,
          source_version: missingCorpus
            ? "snapshot-unavailable"
            : scenario.corpusVersion,
          method: scenario.method,
          similarity: scenario.similarity,
        },
        license: {
          id: scenario.licenseId,
          evidence_type: scenario.licenseType,
          confidence: scenario.licenseConfidence,
        },
        risk: {
          tier: scenario.baseRisk.toLowerCase(),
          factors: scenario.factors,
        },
        verification: {
          status: verificationPassed ? "passed" : "failed_closed",
          policy_version: `ip-policy-${policyVersion}`,
        },
        disposition: disp
          ? {
              status: disp.action.toLowerCase().replace(/\s+/g, "_"),
              reviewer: disp.reviewer,
              note: disp.note,
              expiry: disp.expiry ?? null,
              recorded_at: disp.ts,
            }
          : { status: scenario.defaultDisposition, reviewer: null },
        release_gate: {
          decision: gateDecision.status,
          reason_codes: gateDecision.reasons,
          legal_clearance_claimed: false,
        },
      },
      null,
      2
    );
  }, [
    scenario,
    dispositions,
    breakHash,
    missingCorpus,
    verificationPassed,
    policyVersion,
    gateDecision,
  ]);

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(liveEvidenceJson);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const exportCsv = () => {
    const header = "finding_id,repo,file,range,risk,license,verification,gate,reason";
    const row = [
      scenario.findingId,
      scenario.repo,
      scenario.filePath,
      scenario.range,
      scenario.baseRisk,
      scenario.licenseId,
      verificationPassed ? "passed" : "failed_closed",
      gateDecision.status,
      gateDecision.reasons.join(";"),
    ]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(",");
    downloadFile(
      `${header}\n${row}\n`,
      `${scenario.findingId}-evidence.csv`,
      "text/csv"
    );
    appendAudit(
      "GATE",
      personas[activePersona].name,
      `Exported CSV evidence packet for ${scenario.findingId}.`
    );
  };

  const filteredAudit =
    auditFilter === "ALL"
      ? auditLog
      : auditLog.filter((e) => e.type === auditFilter);

  return (
    <div className="demo-shell">
      <div className="demo-topbar">
        <div className="demo-topbar-left">
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={onBackOverview}
          >
            ← Back to Overview
          </button>
          <div>
            <p className="eyebrow light">Interactive Demo Console · Simulated Data</p>
            <h1 className="demo-title">
              CODETRACE IQ <span className="grad-text">Agentic Workbench</span>
            </h1>
          </div>
        </div>

        <div className="demo-topbar-right">
          <button
            type="button"
            className="btn btn-ghost light-btn btn-sm"
            onClick={resetDemo}
            title="Clear saved demo state, dispositions, and audit log"
          >
            ↺ Reset Demo
          </button>
          <div
            className="demo-gate-badge"
            style={{ ["--gate-color" as string]: gateDecision.color }}
            aria-live="polite"
          >
            <span className="gate-dot" />
            <div>
              <span className="gate-label">Gate · ip-policy-{policyVersion}</span>
              <strong>{gateDecision.status}</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Artifact Intake Sources (Presets / Simulated GitHub / Local Upload) */}
      <IntakeSources
        presets={DEMO_SCENARIOS}
        activeScenarioId={scenarioId}
        customLabel={customLabel}
        onSelectPreset={(id) => {
          setCustomScenario(null);
          setCustomLabel(null);
          setScenarioId(id);
          setBreakHash(false);
          setMissingCorpus(false);
          setCurrentStage(pipeline.length - 1);
          setScanning(false);
          const picked = DEMO_SCENARIOS.find((x) => x.id === id) ?? DEMO_SCENARIOS[0];
          appendAudit(
            "SCAN",
            personas[activePersona].name,
            `Switched demo scenario to ${picked.findingId} (${picked.title}).`
          );
        }}
        onImportGithubPr={(pr) => {
          setCustomScenario(null);
          setCustomLabel(`GitHub ${pr.repo} ${pr.prNumber}`);
          setScenarioId(pr.mappedScenarioId);
          setBreakHash(false);
          setMissingCorpus(false);
          setTab("scan");
          setScanRuns((r) => r + 1);
          setCurrentStage(0);
          setScanning(true);
          appendAudit(
            "SCAN",
            "GitHub Webhook (Simulated)",
            `Pulled ${pr.repo} ${pr.prNumber} ("${pr.title}") into the Agentic Factory.`
          );
        }}
        onUploadScenario={(uploaded, fileName) => {
          setCustomScenario(uploaded);
          setCustomLabel(`Local: ${fileName}`);
          setBreakHash(false);
          setMissingCorpus(false);
          setTab("scan");
          setScanRuns((r) => r + 1);
          setCurrentStage(0);
          setScanning(true);
          appendAudit(
            "SCAN",
            "Local File Intake (Browser-only)",
            `Loaded "${fileName}" locally (SHA-256 ${uploaded.blobSha256.slice(0, 12)}…) and started Factory Run.`
          );
        }}
      />

      {/* Live Traditional vs Agentic Verdict Strip */}
      <div className="verdict-strip" aria-live="polite">
        <div className="verdict-col is-trad">
          <span className="verdict-tag">Traditional SBOM Scanner</span>
          <p>
            0 new packages declared — <strong>No issue reported</strong> (misses generated fragments &amp; missing AI telemetry).
          </p>
        </div>
        <div
          className="verdict-col is-agent"
          style={{ ["--gate-color" as string]: gateDecision.color }}
        >
          <span className="verdict-tag">CODETRACE IQ · Agentic</span>
          <p>
            Risk <strong>{scenario.baseRisk}</strong> · License{" "}
            <code>{scenario.licenseId}</code> · Gate{" "}
            <strong style={{ color: gateDecision.color }}>{gateDecision.status}</strong>{" "}
            — full evidence packet preserved.
          </p>
        </div>
      </div>

      {/* Module Tabs */}
      <div className="demo-tabs" role="tablist" aria-label="Demo features">
        {DEMO_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`demo-tab${tab === t.id ? " on" : ""}`}
            onClick={() => setTab(t.id)}
          >
            <span aria-hidden="true">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* Active Demo Module Panel */}
      <div className="demo-panel" role="tabpanel">
        {/* ================= 1. LIVE SCAN (AGENTIC FACTORY) ================= */}
        {tab === "scan" && (
          <div className="factory-tab-stack">
            <AgentFactory
              scenario={scenario}
              currentStage={currentStage}
              scanning={scanning}
              speed={speed}
              scanRuns={scanRuns}
              verificationPassed={verificationPassed}
              gateStatus={gateDecision.status}
              gateColor={gateDecision.color}
              onSelectStage={(idx) => {
                setScanning(false);
                setCurrentStage(idx);
              }}
              onRunScan={() => startScan()}
              onToggleSpeed={() => setSpeed((s) => (s === 1 ? 2 : 1))}
              onStepNext={() => {
                setScanning(false);
                setCurrentStage((c) => {
                  const next = (c + 1) % pipeline.length;
                  appendAudit(
                    "AGENT",
                    pipeline[next].agent,
                    `Stepped manually to station ${next + 1}/8 (${pipeline[next].name}).`
                  );
                  return next;
                });
              }}
            />

            <div className="demo-grid-2 factory-bottom-telemetry">
              <div className="demo-console-box">
                <div className="console-head">
                  <span className="live-dot" />
                  <strong>Live Agent Telemetry Stream</strong>
                  <span className="console-meta">
                    Run #{scanRuns} · {scenario.findingId}
                  </span>
                </div>
                <div className="console-body" ref={logRef} aria-live="polite">
                  {scenario.stageLogs
                    .slice(0, currentStage + 1)
                    .map((line, i) => (
                      <div key={i} className="console-line">
                        <span className="console-tag">[{pipeline[i].name}]</span>
                        <span>{line}</span>
                      </div>
                    ))}
                  {scanning && (
                    <div className="console-line console-cursor">
                      <span className="console-tag">
                        [{pipeline[Math.min(currentStage + 1, 7)].name}]
                      </span>
                      <span>Awaiting bounded station output…</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="factor-mini-grid">
                <h3>Visible Risk Factors ({scenario.baseRisk})</h3>
                {scenario.factors.map((f) => (
                  <div key={f.name} className="factor-mini-row">
                    <span>{f.name}</span>
                    <span className={`risk-pill risk-${f.level.toLowerCase()}`}>
                      {f.level}
                    </span>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  style={{ marginTop: "0.85rem", width: "100%" }}
                  onClick={() => setTab("evidence")}
                >
                  ▶ Watch Evidence Replay →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. CODE & LINEAGE ================= */}
        {tab === "diff" && (
          <div>
            <div className="demo-panel-head">
              <div>
                <h2>Code Diff &amp; Provenance Inspector</h2>
                <p className="muted-light">
                  {scenario.repo} · <code>{scenario.filePath}</code> (lines{" "}
                  {scenario.range}) · commit <code>{scenario.commit}</code>
                </p>
              </div>
              <span className={`risk-pill risk-${scenario.baseRisk.toLowerCase()}`}>
                Similarity: {scenario.method === "incomplete" ? "Incomplete" : `${Math.round(scenario.similarity * 100)}% (${scenario.method})`}
              </span>
            </div>

            <div className="code-inspector">
              <div className="code-inspector-bar">
                <span>{scenario.filePath}</span>
                <span>
                  SHA-256: <code>{scenario.blobSha256.slice(0, 16)}…</code>
                </span>
              </div>
              <div className="code-lines">
                {scenario.codeLines.map((line) => (
                  <div
                    key={line.num}
                    className={`code-line${line.flagged ? " is-flagged" : ""}`}
                  >
                    <span className="line-num">{line.num}</span>
                    <code>{line.text || " "}</code>
                    {line.matchNote && (
                      <span className="line-note">{line.matchNote}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="remediation-box">
              <h3>Remediation Advisor Options (recommendations only — never auto-rewrites)</h3>
              <ul>
                {scenario.remediationOptions.map((opt) => (
                  <li key={opt}>{opt}</li>
                ))}
              </ul>
            </div>

            <h3 className="demo-subhead">Interactive Provenance Lineage Graph</h3>
            <InteractiveLineage nodes={scenario.lineage} compact />
          </div>
        )}

        {/* ================= 3. CHALLENGE & VERIFY ================= */}
        {tab === "challenge" && (
          <div className="demo-grid-2">
            <div>
              <div className="demo-panel-head">
                <div>
                  <h2>Adversarial Challenge Agent</h2>
                  <p className="muted-light">
                    Actively tries to disprove the finding before wasting reviewer time.
                  </p>
                </div>
              </div>
              <div className="challenge-list">
                {scenario.challengeTests.map((t) => {
                  const retested = challengeOverrides[t.id];
                  return (
                    <div key={t.id} className="challenge-card">
                      <div className="challenge-head">
                        <strong>{t.label}</strong>
                        <span className={`challenge-badge res-${t.result}`}>
                          {t.result}
                        </span>
                      </div>
                      <p className="challenge-hyp">{t.hypothesis}</p>
                      <p className="challenge-det">{t.detail}</p>
                      <button
                        type="button"
                        className="btn btn-ghost light-btn btn-sm"
                        onClick={() => {
                          setChallengeOverrides((p) => ({
                            ...p,
                            [t.id]: !p[t.id],
                          }));
                          appendAudit(
                            "AGENT",
                            "Challenge Agent",
                            `Re-executed adversarial check "${t.label}" on ${scenario.findingId}: ${t.result}.`
                          );
                        }}
                      >
                        {retested ? "✓ Re-verified" : "Re-run check"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="demo-panel-head">
                <div>
                  <h2>Verification Agent (Fail-Closed)</h2>
                  <p className="muted-light">
                    Simulate tampered hashes or unreachable corpora to watch the gate fail closed.
                  </p>
                </div>
              </div>

              <div className="sim-toggles">
                <label className="sim-toggle">
                  <input
                    type="checkbox"
                    checked={breakHash}
                    onChange={(e) => {
                      setBreakHash(e.target.checked);
                      appendAudit(
                        "VERIFY",
                        "Verification Simulator",
                        `Simulated SHA-256 hash mismatch: ${String(e.target.checked)}.`
                      );
                    }}
                  />
                  Simulate broken SHA-256 hash
                </label>
                <label className="sim-toggle">
                  <input
                    type="checkbox"
                    checked={missingCorpus}
                    onChange={(e) => {
                      setMissingCorpus(e.target.checked);
                      appendAudit(
                        "VERIFY",
                        "Verification Simulator",
                        `Simulated unreachable corpus snapshot: ${String(e.target.checked)}.`
                      );
                    }}
                  />
                  Simulate missing corpus snapshot
                </label>
              </div>

              <ul className="verify-list">
                {verificationChecks.map((c) => (
                  <li key={c.label} className={c.ok ? "is-ok" : "is-fail"}>
                    <span className="verify-icon">{c.ok ? "✓" : "✕"}</span>
                    <div>
                      <strong>{c.label}</strong>
                      <p>{c.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div
                className={`verify-banner${verificationPassed ? " is-ok" : " is-fail"}`}
                aria-live="polite"
              >
                {verificationPassed
                  ? "Verification Passed — all mandatory integrity checks succeeded."
                  : "FAIL-CLOSED TRIGGERED — broken or missing evidence blocks release immediately."}
              </div>
            </div>
          </div>
        )}

        {/* ================= 4. REVIEW QUEUE ================= */}
        {tab === "review" && (
          <div className="demo-grid-2">
            <div>
              <h2>Human Review Queue &amp; Persona Lens</h2>
              <p className="muted-light">
                Switch personas to see how one evidence trail serves six enterprise roles.
              </p>
              <div className="persona-tabs dark-tabs" role="tablist" aria-label="Active persona">
                {personas.map((p, i) => (
                  <button
                    key={p.name}
                    type="button"
                    role="tab"
                    aria-selected={i === activePersona}
                    className={i === activePersona ? "on" : ""}
                    onClick={() => setActivePersona(i)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <div className="persona-lens-card">
                <p className="eyebrow light">Active Role View</p>
                <h3>{personas[activePersona].name}</h3>
                <p>{personas[activePersona].need}</p>
                <dl>
                  <div>
                    <dt>Primary surface</dt>
                    <dd>{personas[activePersona].focusView}</dd>
                  </div>
                  <div>
                    <dt>Sample queue alert</dt>
                    <dd>{personas[activePersona].sampleAlert}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="disposition-card">
              <h3>Record Disposition — {scenario.findingId}</h3>
              <p className="muted-light">
                All dispositions are appended to the immutable audit log and immediately re-evaluate the release gate.
              </p>

              <div className="form-field">
                <label htmlFor="disp-action">Disposition action</label>
                <select
                  id="disp-action"
                  value={dispAction}
                  onChange={(e) =>
                    setDispAction(e.target.value as DispositionRecord["action"])
                  }
                >
                  <option value="Accept">Accept</option>
                  <option value="Remediate">Remediate</option>
                  <option value="Attribute">Attribute</option>
                  <option value="License Review">License Review</option>
                  <option value="False Positive">False Positive</option>
                  <option value="Exception">Request Time-Bound Exception</option>
                </select>
              </div>

              {dispAction === "Exception" && (
                <div className="form-field">
                  <label htmlFor="disp-expiry">
                    Exception expiry date (max {policy.maxExceptionDays} days)
                  </label>
                  <input
                    id="disp-expiry"
                    type="date"
                    value={dispExpiry}
                    onChange={(e) => setDispExpiry(e.target.value)}
                  />
                </div>
              )}

              <div className="form-field">
                <label htmlFor="disp-note">Reviewer rationale</label>
                <textarea
                  id="disp-note"
                  rows={3}
                  placeholder="Add rationale, attribution reference, or ticket link…"
                  value={dispNote}
                  onChange={(e) => setDispNote(e.target.value)}
                />
              </div>

              <button
                type="button"
                className="btn btn-primary"
                onClick={recordDisposition}
              >
                Record &amp; Audit Disposition
              </button>

              {dispositions[scenario.findingId] && (
                <div className="recorded-banner" aria-live="polite">
                  <strong>
                    Latest recorded: {dispositions[scenario.findingId].action}
                  </strong>{" "}
                  by {dispositions[scenario.findingId].reviewer}
                  <p>{dispositions[scenario.findingId].note}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= 5. POLICY & GATE ================= */}
        {tab === "policy" && (
          <div className="demo-grid-2">
            <div>
              <h2>Policy-as-Code Studio</h2>
              <p className="muted-light">
                Release gates are deterministic policy rules — never LLM judgment. Every change increments the policy version and logs an audit event.
              </p>

              <div className="policy-toggles">
                {(
                  [
                    ["blockCritical", "Hard-block Critical risk findings"],
                    ["blockHighUncertain", "Hold High matches with uncertain inferred license"],
                    ["failClosedUnknown", "Fail closed on Unknown / incomplete evidence"],
                    ["requireChallenge", "Require Challenge Agent completion before gate"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="policy-row">
                    <span>
                      <strong>{label}</strong>
                      <small>Rule key: <code>{key}</code></small>
                    </span>
                    <input
                      type="checkbox"
                      checked={policy[key]}
                      onChange={() => togglePolicy(key)}
                    />
                  </label>
                ))}

                <div className="policy-row">
                  <span>
                    <strong>Max exception duration (days)</strong>
                    <small>Enforces time-bound, auditable waivers</small>
                  </span>
                  <input
                    type="number"
                    min={7}
                    max={90}
                    className="days-input"
                    value={policy.maxExceptionDays}
                    onChange={(e) => {
                      const val = Math.max(7, Math.min(90, Number(e.target.value) || 30));
                      setPolicy((p) => ({ ...p, maxExceptionDays: val }));
                      setPolicyVersion((v) => v + 1);
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="gate-outcome-card" style={{ ["--gate-color" as string]: gateDecision.color }}>
              <p className="eyebrow light">Deterministic Evaluation</p>
              <div className="gate-big">{gateDecision.status}</div>
              <p className="muted-light">
                Policy version: <code>ip-policy-{policyVersion}</code> · Scenario:{" "}
                <code>{scenario.findingId}</code>
              </p>
              <h3>Reason Codes</h3>
              <ul className="reason-chips">
                {gateDecision.reasons.map((r) => (
                  <li key={r}><code>{r}</code></li>
                ))}
              </ul>
              <p className="gate-disclaimer">
                Note: “ALLOW” indicates policy thresholds were met for this simulated PR — not a determination of copyright ownership or legal clearance.
              </p>
            </div>
          </div>
        )}

        {/* ================= 6. EVIDENCE PACKET & AUDIT ================= */}
        {tab === "evidence" && (
          <div className="evidence-tab-stack">
            <EvidenceReplay
              scenario={scenario}
              auditLog={auditLog}
              gateStatus={gateDecision.status}
              gateColor={gateDecision.color}
              policyVersion={policyVersion}
            />
            <div className="demo-grid-2">
            <div>
              <div className="demo-panel-head">
                <div>
                  <h2>Live Evidence Packet</h2>
                  <p className="muted-light">
                    Synced in real time with your scenario, verification toggles, policy version, and dispositions.
                  </p>
                </div>
                <div className="demo-actions">
                  <button type="button" className="btn btn-primary btn-sm" onClick={copyJson}>
                    {copied ? "✓ Copied" : "Copy JSON"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost light-btn btn-sm"
                    onClick={() => {
                      downloadFile(
                        liveEvidenceJson,
                        `${scenario.findingId}-evidence.json`,
                        "application/json"
                      );
                      appendAudit(
                        "GATE",
                        personas[activePersona].name,
                        `Exported JSON evidence packet for ${scenario.findingId}.`
                      );
                    }}
                  >
                    ↓ JSON
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost light-btn btn-sm"
                    onClick={exportCsv}
                  >
                    ↓ CSV
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost light-btn btn-sm"
                    onClick={() => window.print()}
                  >
                    ⎙ Print / PDF
                  </button>
                </div>
              </div>
              <pre className="code-block demo-json">
                <code>{liveEvidenceJson}</code>
              </pre>
            </div>

            <div>
              <div className="demo-panel-head">
                <div>
                  <h2>Immutable Audit Log</h2>
                  <p className="muted-light">
                    Append-only chained event log recording 100% of actions in this session.
                  </p>
                </div>
                <select
                  aria-label="Filter audit events"
                  className="audit-filter"
                  value={auditFilter}
                  onChange={(e) => setAuditFilter(e.target.value)}
                >
                  <option value="ALL">All events ({auditLog.length})</option>
                  <option value="SCAN">SCAN</option>
                  <option value="AGENT">AGENT</option>
                  <option value="VERIFY">VERIFY</option>
                  <option value="POLICY">POLICY</option>
                  <option value="REVIEW">REVIEW</option>
                  <option value="GATE">GATE</option>
                </select>
              </div>
              <div className="audit-feed">
                {[...filteredAudit].reverse().map((ev) => (
                  <div key={ev.id} className="audit-row">
                    <div className="audit-row-head">
                      <span className={`audit-type type-${ev.type.toLowerCase()}`}>
                        {ev.type}
                      </span>
                      <strong>{ev.actor}</strong>
                      <span className="audit-ts">{ev.ts}</span>
                    </div>
                    <p>{ev.message}</p>
                    <small>
                      {ev.id} · chain hash <code>{ev.hash}</code>
                    </small>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </div>
        )}
      </div>

      <p className="demo-footer-note">
        Interactive Demo uses simulated, illustrative data. No repository code leaves your browser. Not legal advice.
      </p>
    </div>
  );
}
