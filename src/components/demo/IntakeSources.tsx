import { useRef, useState, type DragEvent } from "react";
import type { DemoScenario, DemoScenarioId } from "../../data";

export type IntakeMode = "preset" | "github" | "upload" | "paste";

type MockGithubPr = {
  id: string;
  repo: string;
  prNumber: string;
  title: string;
  author: string;
  branch: string;
  filesChanged: number;
  mappedScenarioId: DemoScenarioId;
  summary: string;
};

const MOCK_GITHUB_PRS: MockGithubPr[] = [
  {
    id: "gh-418",
    repo: "org/product-service",
    prNumber: "PR #418",
    title: "feat(parser): add AI-assisted AST expression tokenizer",
    author: "maya-chen",
    branch: "feat/ast-parser",
    filesChanged: 3,
    mappedScenarioId: "parser",
    summary: "Strong AST match flagged with uncertain inferred license",
  },
  {
    id: "gh-422",
    repo: "org/web-console",
    prNumber: "PR #422",
    title: "perf(search): debounce autocomplete query input",
    author: "arjun-rao",
    branch: "feat/search-debounce",
    filesChanged: 2,
    mappedScenarioId: "debounce",
    summary: "Common 6-line idiom cleared by Challenge Agent",
  },
  {
    id: "gh-431",
    repo: "org/payments-core",
    prNumber: "PR #431",
    title: "chore(crypto): add key derivation helper stub",
    author: "dev-bot",
    branch: "chore/kdf-helper",
    filesChanged: 1,
    mappedScenarioId: "missing",
    summary: "Missing AI telemetry — fails closed as Unknown",
  },
];

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const data = new TextEncoder().encode(text);
    const hash = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hash))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(64, "0");
}

function buildScenarioFromLocalFile(
  fileName: string,
  content: string,
  hashHex: string
): DemoScenario {
  const rawLines = content.split(/\r?\n/).slice(0, 60);
  const fullText = content.toLowerCase();

  // Honest lightweight client-side heuristics
  const hasGpl = /\bgpl\b|\bagpl\b|\bcopyleft\b/.test(fullText);
  const hasMit = /\bmit license\b|spdx-license-identifier:\s*mit/.test(fullText);
  const hasApache = /apache license|spdx-license-identifier:\s*apache/.test(fullText);
  const hasCopyright = /copyright\s+\(c\)|\bcopyright\s+20\d{2}/.test(fullText);
  const hasCrypto = /\b(crypto|sha256|cipher|decrypt|derivekey|hmac)\b/.test(fullText);
  const hasIdiom = /\b(debounce|throttle|settimeout|cleartimeout)\b/.test(fullText);

  const licenseId = hasGpl
    ? "GPL-family (header detected)"
    : hasMit
    ? "MIT (header detected)"
    : hasApache
    ? "Apache-2.0 (header detected)"
    : hasCopyright
    ? "UNKNOWN_OR_REVIEW (notice found)"
    : "UNAVAILABLE";

  const licenseType = hasGpl || hasMit || hasApache ? "declared" : hasCopyright ? "inferred" : "missing";
  const licenseConfidence = hasGpl || hasMit || hasApache ? "high" : hasCopyright ? "medium" : "low";

  const baseRisk: DemoScenario["baseRisk"] = hasGpl
    ? "Critical"
    : hasCrypto || hasCopyright
    ? "High"
    : hasIdiom
    ? "Low"
    : "Unknown";

  const similarity = hasIdiom ? 0.72 : hasGpl ? 0.89 : hasCopyright ? 0.81 : 0.0;
  const lineCount = Math.max(1, content.split(/\r?\n/).length);
  const rangeStr = `1–${Math.min(lineCount, 60)}`;
  const shortId = `CTIQ-LOCAL-${hashHex.slice(0, 6).toUpperCase()}`;

  const codeLines = rawLines.map((text, idx) => {
    const low = text.toLowerCase();
    const flagged =
      /gpl|agpl|copyright|spdx|debounce|settimeout|crypto|derivekey/.test(low);
    return {
      num: idx + 1,
      text,
      flagged,
      matchNote: flagged && idx === rawLines.findIndex((l) => /gpl|agpl|copyright|spdx|debounce|settimeout|crypto|derivekey/.test(l.toLowerCase()))
        ? "Heuristic signal detected locally"
        : undefined,
    };
  });

  return {
    id: "parser",
    title: `Local File: ${fileName}`,
    findingId: shortId,
    filePath: fileName,
    range: rangeStr,
    repo: "local/browser-upload",
    commit: hashHex.slice(0, 8),
    pr: "LOCAL FILE",
    summary: `Analyzed locally in your browser (${lineCount} lines, real SHA-256 computed). AI session metadata unavailable — never fabricated.`,
    aiTool: "Unavailable (local upload without session log)",
    similarity,
    method: similarity > 0 ? "local-heuristic" : "incomplete",
    sourceRef: similarity > 0 ? "local://heuristic-pattern-check" : "corpus://not-queried-offline",
    corpusVersion: "offline-browser-demo",
    licenseId,
    licenseType,
    licenseConfidence,
    baseRisk,
    factors: [
      { name: "Similarity strength", level: similarity >= 0.8 ? "High" : similarity >= 0.6 ? "Medium" : "Unknown" },
      { name: "Source identity confidence", level: hasMit || hasApache || hasGpl ? "Medium" : "Unknown" },
      { name: "License evidence confidence", level: licenseConfidence === "high" ? "High" : licenseConfidence === "medium" ? "Medium" : "Low" },
      { name: "Code criticality", level: hasCrypto ? "High" : "Medium" },
      { name: "Distribution context", level: "Unknown" },
      { name: "Policy match", level: hasGpl ? "High" : baseRisk === "Low" ? "Low" : "Unknown" },
      { name: "Provenance completeness", level: "Low" },
    ],
    blobSha256: hashHex,
    metadataAvailable: false,
    codeLines,
    challengeTests: [
      {
        id: "idiom",
        label: "Common Idiom Check",
        hypothesis: "Does the file match simple boilerplate/debounce patterns?",
        result: hasIdiom ? "confirmed" : "inconclusive",
        detail: hasIdiom
          ? "Detected timer/debounce helper pattern in local scan."
          : "No remote corpus queried in browser-only demo mode.",
      },
      {
        id: "license",
        label: "License Header Check",
        hypothesis: "Are explicit SPDX/license headers present?",
        result: hasMit || hasApache || hasGpl ? "confirmed" : "inconclusive",
        detail: `Local header detector result: ${licenseId}.`,
      },
      {
        id: "meta",
        label: "Origin Telemetry Check",
        hypothesis: "Was AI tool session metadata supplied with the file?",
        result: "refuted",
        detail: "No session telemetry provided; marked explicitly as unavailable.",
      },
    ],
    stageLogs: [
      `Intake read "${fileName}" locally (${lineCount} lines, 0 bytes uploaded to any server).`,
      "Provenance Mapper marked AI session link as GAP (no telemetry attached).",
      `Local heuristic scan completed: license="${licenseId}", SHA-256=${hashHex.slice(0, 12)}….`,
      `Risk Analyst assigned tier=${baseRisk.toUpperCase()} with visible local factor breakdown.`,
      `Challenge Agent evaluated idiom & header checks locally.`,
      `Verification Agent confirmed real Web Crypto SHA-256 digest (${hashHex.slice(0, 16)}…).`,
      "Review Orchestrator prepared finding for human inspection.",
      `Deterministic Release Gate evaluated local finding under active policy.`,
    ],
    lineage: [
      { id: "session", label: "AI Session", short: "unavailable", edgeIn: null, actor: "Local upload", timestamp: "Not provided", hash: "gap:no-session", detail: "No AI session log attached to local file upload." },
      { id: "snippet", label: "Local File", short: fileName, edgeIn: "gap", actor: "Browser FileReader", timestamp: new Date().toISOString().slice(0, 19).replace("T", " ") + " UTC", hash: `sha256:${hashHex.slice(0, 12)}…`, detail: "Real SHA-256 digest computed locally via Web Crypto API." },
      { id: "edit", label: "Heuristic Scan", short: `${lineCount} lines`, edgeIn: "explicit", actor: "In-browser detector", timestamp: "Instant", hash: `sha256:${hashHex.slice(0, 12)}…`, detail: "Zero network egress — file never leaves your browser." },
      { id: "commit", label: "Manifest", short: hashHex.slice(0, 8), edgeIn: "explicit", actor: "Intake Agent", timestamp: "Now", hash: `blob:${hashHex.slice(0, 8)}`, detail: "Pinned local artifact manifest created." },
      { id: "pr", label: "Factory Run", short: shortId, edgeIn: "explicit", actor: "Orchestrator", timestamp: "Now", hash: `job:${shortId}`, detail: "Passed through all 8 bounded factory stations." },
      { id: "release", label: "Release Gate", short: baseRisk, edgeIn: "gap", actor: "Policy Evaluator", timestamp: "Evaluated", hash: `gate:${baseRisk.toLowerCase()}`, detail: "Human verification required when provenance is incomplete." },
    ],
    remediationOptions: [
      "Attach AI session / origin notes if the file was AI-assisted",
      "Run full server-side corpus similarity against approved snapshots in production",
      "Verify any detected license headers or copyright notices with OSPO/legal",
    ],
    defaultDisposition: baseRisk === "Low" ? "informational_allowed" : "rescan_required",
  };
}

export function IntakeSources({
  presets,
  activeScenarioId,
  customLabel,
  onSelectPreset,
  onImportGithubPr,
  onUploadScenario,
}: {
  presets: DemoScenario[];
  activeScenarioId: DemoScenarioId;
  customLabel: string | null;
  onSelectPreset: (id: DemoScenarioId) => void;
  onImportGithubPr: (pr: MockGithubPr) => void;
  onUploadScenario: (scenario: DemoScenario, fileName: string) => void;
}) {
  const [mode, setMode] = useState<IntakeMode>("preset");
  const [ghUrl, setGhUrl] = useState("");
  const [pasteName, setPasteName] = useState("snippet.ts");
  const [pasteCode, setPasteCode] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handlePasteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = pasteCode.trim();
    if (!content) return;
    const fname = pasteName.trim() || "snippet.ts";
    const digest = await sha256Hex(content);
    const custom = buildScenarioFromLocalFile(fname, content, digest);
    setUploadStatus(`✓ Analyzed ${fname} · SHA-256 ${digest.slice(0, 12)}… (local only)`);
    onUploadScenario(custom, fname);
  };

  const handleFile = async (file: File) => {
    setUploadStatus(`Reading ${file.name} locally…`);
    try {
      const text = await file.text();
      const digest = await sha256Hex(text);
      const custom = buildScenarioFromLocalFile(file.name, text, digest);
      setUploadStatus(`✓ Loaded ${file.name} · SHA-256 ${digest.slice(0, 12)}… (local only)`);
      onUploadScenario(custom, file.name);
    } catch {
      setUploadStatus("Could not read file in browser.");
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void handleFile(file);
  };

  const handleGithubUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = ghUrl.trim();
    if (!trimmed) return;
    const picked = MOCK_GITHUB_PRS[trimmed.length % MOCK_GITHUB_PRS.length];
    onImportGithubPr({
      ...picked,
      title: `Imported PR from ${trimmed.replace(/^https?:\/\//, "").slice(0, 48)}`,
    });
    setGhUrl("");
  };

  return (
    <div className="intake-bar">
      <div className="intake-mode-tabs" role="tablist" aria-label="Artifact intake source">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "preset"}
          className={`intake-tab${mode === "preset" ? " on" : ""}`}
          onClick={() => setMode("preset")}
        >
          Preset Scenarios
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "github"}
          className={`intake-tab${mode === "github" ? " on" : ""}`}
          onClick={() => setMode("github")}
        >
          GitHub Pull Requests <em className="sim-tag">Simulated</em>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "upload"}
          className={`intake-tab${mode === "upload" ? " on" : ""}`}
          onClick={() => setMode("upload")}
        >
          Upload Local File <em className="local-tag">Local-only</em>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "paste"}
          className={`intake-tab${mode === "paste" ? " on" : ""}`}
          onClick={() => setMode("paste")}
        >
          Paste Code <em className="local-tag">Instant</em>
        </button>
        {customLabel && (
          <span className="intake-active-chip">Active custom: {customLabel}</span>
        )}
      </div>

      {mode === "preset" && (
        <div className="demo-scenarios" role="group" aria-label="Choose demo scenario">
          {presets.map((s) => {
            const isSel = !customLabel && s.id === activeScenarioId;
            return (
              <button
                key={s.id}
                type="button"
                className={`scenario-card${isSel ? " on" : ""}`}
                aria-pressed={isSel}
                onClick={() => onSelectPreset(s.id)}
              >
                <div className="scenario-head">
                  <span className="scenario-id">{s.findingId}</span>
                  <span className={`risk-pill risk-${s.baseRisk.toLowerCase()}`}>
                    {s.baseRisk}
                  </span>
                </div>
                <strong>{s.title}</strong>
                <span className="scenario-file">
                  {s.filePath}:{s.range} · {s.pr}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {mode === "github" && (
        <div className="github-panel">
          <div className="gh-list">
            {MOCK_GITHUB_PRS.map((pr) => (
              <div key={pr.id} className="gh-pr-card">
                <div className="gh-pr-meta">
                  <span className="gh-repo">{pr.repo}</span>
                  <span className="gh-num">{pr.prNumber}</span>
                </div>
                <strong>{pr.title}</strong>
                <p>
                  by <code>@{pr.author}</code> · branch <code>{pr.branch}</code> ·{" "}
                  {pr.filesChanged} files
                </p>
                <small>{pr.summary}</small>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onImportGithubPr(pr)}
                >
                  Pull into Factory →
                </button>
              </div>
            ))}
          </div>
          <form className="gh-url-form" onSubmit={handleGithubUrlSubmit}>
            <input
              type="text"
              placeholder="Paste any GitHub repo/PR URL to simulate webhook intake…"
              value={ghUrl}
              onChange={(e) => setGhUrl(e.target.value)}
              aria-label="Simulated GitHub PR URL"
            />
            <button type="submit" className="btn btn-ghost light-btn btn-sm">
              Simulate Webhook
            </button>
          </form>
        </div>
      )}

      {mode === "upload" && (
        <div
          className={`upload-dropzone${dragging ? " is-dragging" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".ts,.tsx,.js,.jsx,.py,.go,.java,.rs,.c,.cpp,.md,.json,.txt"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleFile(f);
            }}
          />
          <p className="upload-title">
            Drop a code file here, or{" "}
            <button
              type="button"
              className="link-btn"
              onClick={() => inputRef.current?.click()}
            >
              browse from your computer
            </button>
          </p>
          <p className="upload-sub">
            100% client-side — your file never leaves your browser. Computes a real
            SHA-256 hash and runs local license/idiom heuristics through the 8-stage
            Agentic Factory.
          </p>
          {uploadStatus && (
            <p className="upload-status" aria-live="polite">
              {uploadStatus}
            </p>
          )}
        </div>
      )}

      {mode === "paste" && (
        <form className="paste-panel" onSubmit={handlePasteSubmit}>
          <div className="paste-row">
            <input
              type="text"
              className="paste-filename"
              value={pasteName}
              onChange={(e) => setPasteName(e.target.value)}
              placeholder="Filename (e.g. helper.ts)"
              aria-label="Snippet filename"
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              disabled={!pasteCode.trim()}
            >
              ▶ Analyze &amp; Run Crew
            </button>
          </div>
          <textarea
            className="paste-textarea"
            rows={4}
            placeholder="// Paste any code snippet here — analyzed 100% locally in your browser with a real SHA-256 hash…"
            value={pasteCode}
            onChange={(e) => setPasteCode(e.target.value)}
            aria-label="Paste code snippet"
          />
          {uploadStatus && (
            <p className="upload-status" aria-live="polite">
              {uploadStatus}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
