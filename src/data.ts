/* Product copy, data structures, and illustrative demo scenarios. */
import type { LineageNode } from "./components/InteractiveLineage";

export const problemRows = [
  { pain: "Unknown origin of code fragments", impact: "Unclear ownership and auditability", response: "Line/block-level provenance graph with evidence and confidence", agent: "Provenance Mapper", demoTab: "diff" },
  { pain: "Potential license contamination", impact: "Distribution, compliance or remediation risk", response: "License-aware similarity detection and obligation mapping", agent: "License & Obligation", demoTab: "scan" },
  { pain: "AI tool usage not recorded consistently", impact: "Incomplete evidence trail", response: "Provider-neutral capture of model, session, prompt and generation metadata where available", agent: "Intake & Context", demoTab: "diff" },
  { pain: "Review happens late", impact: "Release delays and expensive rewrites", response: "IDE/CI early-warning checks and configurable risk gates", agent: "Release Gate", demoTab: "policy" },
  { pain: "Legal review lacks technical context", impact: "Slow or inconclusive assessments", response: "Evidence packets, affected files, match rationale and reviewer workflow", agent: "Legal Review Orchestrator", demoTab: "review" },
  { pain: "False positives overwhelm teams", impact: "Alert fatigue and adoption failure", response: "Threshold tuning, challenge agent, deduplication and feedback learning", agent: "Challenge Agent", demoTab: "challenge" },
];

export const principleDetails: Record<string, string> = {
  "Evidence-first": "Every finding carries reproducible hashes, line ranges, corpus snapshots, and similarity scores.",
  "Privacy by design": "Hash-first retention by default; raw prompts and snippets stored only when consent and policy permit.",
  "Explainable results": "Risk tiers expose all 7 contributing factors separately — never a single black-box number.",
  "Human legal judgment": "Agents advise and package facts; only authorised counsel or policy owners record legal dispositions.",
  "Developer-friendly": "Early IDE and PR checks deliver concrete remediation options before expensive late-stage rewrites.",
  "Fail-safe release controls": "Broken hashes, missing corpora, or incomplete scans fail closed and are labelled Unknown.",
};

export type Stage = { name: string; short: string; agent: string; does: string; input: string; output: string; workflowSteps: number[] };
export const pipeline: Stage[] = [
  { name: "Ingest", short: "Code, prompts, commits, AI logs", agent: "Intake & Context Agent", does: "Developer opens a PR, imports a bundle, or triggers an IDE/CI scan. Scope, permissions and exclusions are validated before anything is analysed.", input: "Repo / PR diff · AI tool events · uploaded bundle", output: "Validated job manifest with connector identity + ingestion timestamp", workflowSteps: [0, 1] },
  { name: "Trace", short: "Similarity, lineage, source attribution", agent: "Provenance Mapper Agent", does: "Available AI-generation events are captured and linked: generated → edited → committed → merged, each edge labelled explicit or estimated.", input: "Manifest · model/session metadata · commit history", output: "Provenance graph with explicit vs estimated link labels", workflowSteps: [2] },
  { name: "Identify", short: "License, policy, ownership signals", agent: "Similarity + License Agents", does: "Token fingerprints and AST-aware comparison run against approved corpora; license evidence is resolved — declared vs inferred stays separate, uncertainty is kept.", input: "Fingerprints · approved corpora · license evidence", output: "Match candidates with spans, method, score, corpus version", workflowSteps: [3, 4] },
  { name: "Assess", short: "Risk scoring, evidence confidence", agent: "IP Risk Analyst Agent", does: "An explainable risk tier is built from visible factors — never a single unexplained number. Confidence in the evidence itself is scored too.", input: "Matches · license facts · distribution context", output: "Risk tier + factor breakdown + confidence label", workflowSteps: [5] },
  { name: "Challenge", short: "Adversarial review, false-positive checks", agent: "Challenge Agent", does: "The claim is attacked on purpose: common idioms and boilerplate, alternate sources, weak matches. Counter-evidence is recorded, not hidden.", input: "Finding · candidate explanations", output: "Counter-evidence · false-positive likelihood · open questions", workflowSteps: [6] },
  { name: "Verify", short: "Tests citations, reproducible evidence", agent: "Verification Agent", does: "Source references, hashes, match spans, scan completeness and policy version are checked. Broken evidence fails closed — it never passes silently.", input: "All prior outputs · hashes · corpus snapshot", output: "Pass/fail evidence checklist · coverage status", workflowSteps: [6] },
  { name: "Review", short: "Developer + legal approval workflow", agent: "Legal Review Orchestrator", does: "Material findings route to developer, engineering, OSPO or legal queues with the full evidence packet. Humans record the disposition.", input: "Verified finding · policy routing rules", output: "Disposition: accept · remediate · attribute · license-check · false-positive · exception", workflowSteps: [7, 8] },
  { name: "Gate", short: "Release decision, attestation & audit", agent: "Release Gate (deterministic policy)", does: "Policy — not an LLM — blocks, warns or allows the release. Exceptions are scoped, approved, time-limited and audited. The evidence packet is attached to the release.", input: "Policy version · dispositions · exceptions", output: "Block / warn / allow + reason · attestation · audit trail", workflowSteps: [9, 10] },
];

export const workflow11 = [
  "PR / bundle / IDE scan triggered", "Intake validates scope & metadata", "Provenance links AI events to commits",
  "Similarity vs approved corpora", "License evidence resolved", "Explainable risk assessment",
  "Challenge + verification agents", "Routing to review queues", "Reviewer disposition recorded",
  "Deterministic release gate", "Evidence packet + attestation attached",
];

export const comparison = [
  { dim: "When review happens", trad: "Late — pre-release or audit, after the code is already in", agent: "Early — IDE & PR checks, before merge", scenario: "A developer accepts an AI-generated parser helper. CODETRACE IQ flags the fragment inside PR #418 instead of 3 days before quarterly release." },
  { dim: "What is scanned", trad: "Declared packages and dependencies (SBOM)", agent: "Generated/copied fragments, prompt & session metadata, edits, repo history", scenario: "Zero new npm packages were added, so SBOM scanners report clean — yet 38 lines matched an external corpus snapshot." },
  { dim: "Origin evidence", trad: "Package manifest only", agent: "Line/block provenance graph — hashes, ranges, timestamps, confidence", scenario: "Line 120–158 is linked explicitly to session sess_94a2 and blob SHA-256, even after a 14% local refactor." },
  { dim: "Similarity method", trad: "Package / version matching", agent: "Token fingerprints + AST-aware comparison; exact match spans retained", scenario: "Renaming local variables does not evade AST-aware comparison; exact overlapping spans are kept for human review." },
  { dim: "License handling", trad: "Declared license of each package", agent: "Declared vs inferred kept separate; obligations mapped; uncertainty preserved", scenario: "Inferred license stays marked LOW confidence / UNKNOWN_OR_REVIEW rather than silently defaulting to MIT." },
  { dim: "False positives", trad: "Manual triage — alert fatigue is common", agent: "Challenge Agent tests alternate explanations; dedupe + tuned thresholds", scenario: "A 12-line React debounce hook is challenged as a common idiom, reducing alert fatigue before reaching legal." },
  { dim: "Evidence checking", trad: "None, or ad-hoc spot checks", agent: "Verification Agent checks hashes, spans, corpus + policy versions; fails closed", scenario: "If a corpus snapshot is unreachable or a blob hash mismatches, the gate fails closed as Unknown." },
  { dim: "Release decision", trad: "Human reads reports; outcome varies by team", agent: "Deterministic policy gate: block / warn / allow, with reason codes", scenario: "Policy ip-policy-7 deterministically emits BLOCK_HIGH_UNCERTAIN_LICENSE with zero LLM discretion." },
  { dim: "Legal review", trad: "Receives a scanner summary without code context", agent: "Evidence packet: ranges, hashes, model metadata, policy version, chain of custody", scenario: "Counsel receives one exportable JSON/PDF packet containing exact spans, counter-evidence, and policy citations." },
  { dim: "Audit trail", trad: "Ticket history, often incomplete", agent: "Immutable audit events for 100% of decisions and evidence changes", scenario: "Every scan, challenge note, policy toggle, and exception approval is appended with timestamp and actor." },
];

export const agents = [
  { name: "Intake & Context", role: "Normalises repo/PR inputs, source metadata, scan scope and tool events.", control: "Validated job manifest · makes no policy decisions", tools: "Git API · Scope filter", timeout: "30s", failure: "Reject incomplete manifest" },
  { name: "Provenance Mapper", role: "Builds lineage from AI output → edits → commits → PR → release.", control: "Provenance graph · explicit vs estimated labels", tools: "Session adapter · AST diff", timeout: "45s", failure: "Mark gap — never invent" },
  { name: "Code Similarity", role: "Exact, near-duplicate, structural and semantic matching against approved corpora.", control: "Candidates with spans, algorithm, score, corpus version", tools: "Token hash · AST index", timeout: "120s", failure: "Flag Unknown coverage gap" },
  { name: "License & Obligation", role: "Correlates candidate sources with license evidence and possible obligations.", control: "License ID + evidence source + confidence + caveats", tools: "SPDX registry · Notice parser", timeout: "45s", failure: "Keep UNKNOWN_OR_REVIEW" },
  { name: "IP Risk Analyst", role: "Weighs use context, source confidence, distribution exposure and policy impact.", control: "Risk tier with explainable factors — not a legal probability", tools: "Factor matrix · Policy map", timeout: "20s", failure: "Escalate uncertainty" },
  { name: "Challenge", role: "Tries to disprove the match: common idioms, boilerplate, alternate sources.", control: "Counter-evidence · false-positive likelihood · open questions", tools: "Idiom corpus · Alt-source search", timeout: "60s", failure: "Preserve original finding" },
  { name: "Verification", role: "Checks hashes, source links, spans, completeness and every other agent's claims.", control: "Pass/fail checklist · fails closed on broken evidence", tools: "SHA-256 verifier · Schema check", timeout: "30s", failure: "Fail closed (HOLD)" },
  { name: "Remediation Advisor", role: "Outlines rewrite, replacement, attribution or isolation options with trade-offs.", control: "Recommendations only — never auto-rewrites protected code", tools: "Clean-room guide · Attribution tpl", timeout: "45s", failure: "Offer manual review guide" },
  { name: "Legal Review Orchestrator", role: "Routes cases by severity, product and jurisdiction; packages the technical facts.", control: "Review case · explicitly no legal conclusion", tools: "Queue router · Packet builder", timeout: "20s", failure: "Route to fallback OSPO queue" },
  { name: "Release Gate + Audit", role: "Applies deterministic policy to validated states; logs every action and decision.", control: "Block/warn/allow + reason · append-only audit events", tools: "OPA/policy evaluator · Audit log", timeout: "15s", failure: "Default deny on error" },
];

export const riskTiers = [
  { tier: "Critical", color: "#f87171", trigger: "High-confidence source match with prohibited/incompatible license or policy; broad distribution exposure.", action: "Hard block; quarantine finding; alert legal + OSPO.", human: "Legal / authorised policy owner must disposition" },
  { tier: "High", color: "#fb923c", trigger: "Strong match or credible license obligation; uncertainty is material.", action: "Block or hold pending review, per policy.", human: "Engineering + OSPO/legal review" },
  { tier: "Medium", color: "#fbbf24", trigger: "Partial or uncertain match, unclear license, or a provenance gap.", action: "Warn; create review task; resolve before the designated release.", human: "Team lead or compliance review" },
  { tier: "Low", color: "#4ade80", trigger: "Weak similarity, common idiom, or benign approved source.", action: "Informational; evidence recorded; no release hold.", human: "Sampled or policy-based review" },
  { tier: "Unknown", color: "#94a3b8", trigger: "Missing evidence, corpus unavailable, or scan incomplete.", action: "Never shown as “cleared” — flagged as a coverage gap.", human: "Owner decides: rescan, or documented exception" },
];
export const riskFactors = ["Similarity strength", "Source identity confidence", "License evidence confidence", "Code criticality", "Distribution context", "Policy match", "Provenance completeness"];

export const personas = [
  { name: "Software Developer", need: "Fast feedback, clear fix guidance, minimal friction", actions: "Scan locally / in PR · inspect finding · document origin · remediate or request review", focusView: "IDE / PR Diff & Remediation Advisor", sampleAlert: "1 match in src/parser.ts (lines 120–158)" },
  { name: "Engineering Lead", need: "Risk visibility and release confidence", actions: "Team risk dashboard · prioritise · approve remediation plan", focusView: "Sprint PR Queue & Scan Latency", sampleAlert: "2 findings awaiting triage before freeze" },
  { name: "OSPO / Compliance", need: "License obligations and inventory", actions: "Review source/license matches · assign obligations · maintain policy rules", focusView: "License Evidence & Policy Studio", sampleAlert: "1 uncertain inferred license (UNKNOWN_OR_REVIEW)" },
  { name: "Product / IP Counsel", need: "Evidence, context, defensible review history", actions: "Inspect evidence packet · request clarification · record legal disposition", focusView: "Evidence Packet & Review Disposition", sampleAlert: "CTIQ-2026-000184 escalated for legal review" },
  { name: "Release Manager", need: "Policy-based release readiness", actions: "Check gate status · resolve exceptions · approve controlled release", focusView: "Deterministic Release Gate & Exceptions", sampleAlert: "Release blocked pending policy ip-policy-7" },
  { name: "Platform Administrator", need: "Integrations, policy, access, retention", actions: "Configure providers, repos, thresholds, access and audit retention", focusView: "Connectors, Audit Log & Retention", sampleAlert: "Corpus snapshot-2026-12 verified healthy" },
];

export const targets = [
  { metric: "Critical/high-risk detection precision", target: "≥ 85% on adjudicated benchmark", measure: "Confirmed findings / reviewed alerts", pct: 85 },
  { metric: "Provenance coverage", target: "≥ 90% of tracked AI-assisted changes", measure: "Changes with metadata/evidence", pct: 90 },
  { metric: "PR scan latency", target: "P95 under 5 min (standard PR)", measure: "CI telemetry", pct: 78 },
  { metric: "Evidence completeness", target: "≥ 95% required fields on escalations", measure: "Evidence packet validation", pct: 95 },
  { metric: "Reviewer turnaround", target: "30% reduction from baseline", measure: "Workflow timestamps", pct: 30 },
  { metric: "False-positive burden", target: "≤ 15% after tuned rollout", measure: "Rejected / reviewed alerts", pct: 15 },
  { metric: "Auditability", target: "100% of decisions logged", measure: "Audit completeness test", pct: 100 },
];

export const roadmap = [
  { phase: "Phase 0 — Discovery", when: "2–3 weeks", scope: "Threat model, policy mapping, benchmark corpus, legal workflow", exit: "Approved scope + measurable baseline", deliverables: ["Threat model document", "Adjudicated benchmark corpus v1", "OSPO/Legal escalation matrix"] },
  { phase: "Phase 1 — MVP", when: "8–12 weeks", scope: "Git/PR ingestion, provenance, similarity, license evidence, review queue, basic gate, audit", exit: "Pilot scans end-to-end; reproducible evidence packets", deliverables: ["PR connector + intake service", "AST/token similarity service", "Evidence packet export (JSON/CSV)"] },
  { phase: "Phase 2 — Enterprise workflow", when: "6–8 weeks", scope: "IDE/CLI, policy studio, SSO/RBAC, legal routing, exceptions, dashboards", exit: "Multiple teams onboarded; calibrated alerts", deliverables: ["Policy-as-code studio", "SSO/RBAC/ABAC controls", "Expiring exception workflow"] },
  { phase: "Phase 3 — Intelligence scale", when: "8–12 weeks", scope: "More AI adapters, corpus management, challenge/verification agents, VPC", exit: "Benchmark targets met at scale", deliverables: ["Adversarial Challenge Agent tuning", "Fail-closed Verification suite", "VPC / self-hosted runner option"] },
  { phase: "Phase 4 — Continuous assurance", when: "Ongoing", scope: "Release attestations, supply-chain integrations, portfolio reporting", exit: "Provenance built into release governance", deliverables: ["Signed release attestations", "Portfolio compliance dashboards", "Continuous corpus refresh"] },
];

export const gates = [
  { name: "G1 · Product scope", evidence: "Approved requirements, roles, policies and supported integrations", owner: "Product + customer sponsor" },
  { name: "G2 · Detection quality", evidence: "Benchmark report, known limitations, precision/recall by category", owner: "Engineering + OSPO" },
  { name: "G3 · Evidence integrity", evidence: "Reproducible scans, hash/source validation and export test", owner: "Verification / QA" },
  { name: "G4 · Security & privacy", evidence: "Threat model, penetration test, retention/deletion test, tenant isolation", owner: "Security + privacy" },
  { name: "G5 · Legal governance", evidence: "Counsel-approved terminology, escalation process and disclaimer", owner: "Legal / IP counsel" },
  { name: "G6 · Operations", evidence: "SLOs, monitoring, incident runbooks, backup/restore and support model", owner: "SRE / platform" },
  { name: "G7 · Release control", evidence: "Policy gate and exception workflow tested with audit trail", owner: "Release governance" },
  { name: "G8 · Pilot acceptance", evidence: "Developer adoption, reviewer feedback, alert burden and business outcome baseline", owner: "Customer steering group" },
];

export const lineageDetails = [
  { node: "AI session", kind: "Explicit when captured", text: "Provider, model/version, session/request ID, prompt hash/reference and timestamp — captured where the tool permits. Missing fields are marked missing, never invented (FR-02)." },
  { node: "Generated snippet", kind: "Explicit link", text: "Accepted output is hashed and ranged (file + line span + blob hash), so later edits can be diffed against the original generation (FR-03/FR-04)." },
  { node: "Developer edit", kind: "Explicit / estimated", text: "Refactors, copies and merges become lineage edges with a stated relation and confidence. Inferred links are labelled estimated, with the evidence shown." },
  { node: "Commit", kind: "Explicit link", text: "Commit SHA and author identity anchor the fragment in repository history; parent snippets preserve transformation evidence." },
  { node: "Pull request", kind: "Explicit link", text: "PR scans reuse unchanged-file fingerprints for incremental checks inside the P95 < 5 min pilot target, with coverage gaps surfaced — never silently passed." },
  { node: "Release", kind: "Attestation", text: "The final evidence packet and provenance attestation attach to the release record; the gate decision, policy version and exceptions stay reproducible." },
];

export const lifecycle = ["Detected", "Evidence Enriched", "Challenged", "Verified / Evidence Gap", "Risk Classified", "Assigned", "In Review", "Remediate · Attribute · License Review · False Positive · Exception", "Approved / Rejected / Rescan", "Release Gate Evaluated", "Closed & Audited"];

export const exampleJson = `{
  "finding_id": "CTIQ-2026-000184",
  "repository": "org/product-service",
  "commit": "a1b2c3d4",
  "artifact": { "path": "src/parser.ts", "range": "120-158",
                "blob_sha256": "4f8b12c9e1a0…77d9" },
  "match": { "source_ref": "corpus://approved-index/source-42",
             "source_version": "snapshot-2026-12",
             "method": "token+AST", "similarity": 0.91,
             "evidence_confidence": "high" },
  "license": { "id": "UNKNOWN_OR_REVIEW",
               "evidence_type": "inferred", "confidence": "low" },
  "risk": { "tier": "high",
            "factors": ["strong_match", "uncertain_license",
                        "distribution_target"] },
  "challenge": { "status": "completed", "counter_evidence": [],
                 "false_positive_likelihood": "low" },
  "verification": { "status": "passed",
                    "policy_version": "ip-policy-7" },
  "disposition": { "status": "legal_review_required",
                   "reviewer": null },
  "created_at": "2026-12-30T00:00:00Z"
}`;

export type ArchitectureLayer = {
  layer: string;
  components: string;
  notes: string;
  trustBoundary: string;
  failureMode: string;
};

export const architectureLayers: ArchitectureLayer[] = [
  { layer: "Experience", components: "Web console · IDE extension · Git PR app · CLI", notes: "Developer-first findings; accessible UI", trustBoundary: "User browser / IDE", failureMode: "Read-only fallback with cached status" },
  { layer: "Integration", components: "GitHub/GitLab/Bitbucket APIs · CI runners · AI-tool adapters", notes: "Least-privilege scopes; provider-neutral contracts", trustBoundary: "Signed webhook & OAuth boundary", failureMode: "Queue retry with idempotency key" },
  { layer: "Orchestration", components: "Durable workflow engine · queue · deterministic state machine", notes: "Retries, idempotency, agent budgets, human-in-loop waits", trustBoundary: "Internal service mesh", failureMode: "Fail-closed hold on timeout" },
  { layer: "Intelligence", components: "Similarity service · AST/token engine · license resolver · bounded LLM agents", notes: "Deterministic analysis first; LLMs explain, never sole evidence", trustBoundary: "Sandboxed worker pool", failureMode: "Mark finding Unknown — never cleared" },
  { layer: "Evidence & storage", components: "Relational DB · object store · index store · immutable audit store", notes: "Tenant partitioning, encryption, versioned corpora", trustBoundary: "Tenant-isolated KMS encryption", failureMode: "Reject unverified hash reads" },
  { layer: "Policy & gate", components: "Policy-as-code evaluator · approvals service", notes: "Deterministic decisions; explicit policy version", trustBoundary: "Signed policy bundle", failureMode: "Default deny (BLOCK)" },
  { layer: "Security", components: "SSO · RBAC/ABAC · KMS · secrets vault · isolated workers", notes: "Source confidentiality, prompt-injection defences", trustBoundary: "Zero-trust perimeter", failureMode: "Quarantine & alert admin" },
];

/* ================= INTERACTIVE DEMO SCENARIOS (ILLUSTRATIVE) ================= */

export type DemoScenarioId = "parser" | "debounce" | "missing";

export type DemoCodeLine = {
  num: number;
  text: string;
  flagged?: boolean;
  matchNote?: string;
};

export type ChallengeTest = {
  id: string;
  label: string;
  hypothesis: string;
  result: "refuted" | "confirmed" | "inconclusive";
  detail: string;
};

export type DemoScenario = {
  id: DemoScenarioId;
  findingId: string;
  title: string;
  filePath: string;
  range: string;
  repo: string;
  commit: string;
  pr: string;
  summary: string;
  aiTool: string;
  similarity: number;
  method: string;
  sourceRef: string;
  corpusVersion: string;
  licenseId: string;
  licenseType: "declared" | "inferred" | "missing";
  licenseConfidence: "high" | "medium" | "low";
  baseRisk: "Critical" | "High" | "Medium" | "Low" | "Unknown";
  factors: { name: string; level: "High" | "Medium" | "Low" | "Unknown" }[];
  blobSha256: string;
  metadataAvailable: boolean;
  codeLines: DemoCodeLine[];
  challengeTests: ChallengeTest[];
  stageLogs: string[];
  lineage: LineageNode[];
  remediationOptions: string[];
  defaultDisposition: string;
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "parser",
    title: "AI-Assisted AST Parser Helper",
    findingId: "CTIQ-2026-000184",
    filePath: "src/parser.ts",
    range: "120–158",
    repo: "org/product-service",
    commit: "a1b2c3d4",
    pr: "PR #418",
    summary: "Strong token+AST match against approved corpus with uncertain inferred license. Routes to legal review.",
    aiTool: "AI Coding Assistant (session sess_94a2)",
    similarity: 0.91,
    method: "token+AST",
    sourceRef: "corpus://approved-index/source-42",
    corpusVersion: "snapshot-2026-12",
    licenseId: "UNKNOWN_OR_REVIEW",
    licenseType: "inferred",
    licenseConfidence: "low",
    baseRisk: "High",
    factors: [
      { name: "Similarity strength", level: "High" },
      { name: "Source identity confidence", level: "High" },
      { name: "License evidence confidence", level: "Low" },
      { name: "Code criticality", level: "Medium" },
      { name: "Distribution context", level: "High" },
      { name: "Policy match", level: "High" },
      { name: "Provenance completeness", level: "High" },
    ],
    blobSha256: "4f8b12c9e1a0f3b8d9e2c1a4b67890ef123456789abcdef01234567890ab77d9",
    metadataAvailable: true,
    codeLines: [
      { num: 118, text: "export interface TokenNode { kind: string; value: string; pos: number; }" },
      { num: 119, text: "" },
      { num: 120, text: "export function parseExpression(input: string, cursor = 0): TokenNode[] {", flagged: true, matchNote: "91% AST match · source-42" },
      { num: 121, text: "  const nodes: TokenNode[] = [];", flagged: true },
      { num: 122, text: "  while (cursor < input.length) {", flagged: true },
      { num: 123, text: "    const ch = input[cursor];", flagged: true },
      { num: 124, text: "    if (/\\s/.test(ch)) { cursor++; continue; }", flagged: true },
      { num: 125, text: "    if (ch === '(' || ch === ')') {", flagged: true },
      { num: 126, text: "      nodes.push({ kind: 'paren', value: ch, pos: cursor++ });", flagged: true },
      { num: 127, text: "      continue;", flagged: true },
      { num: 128, text: "    }", flagged: true },
      { num: 129, text: "    const start = cursor;", flagged: true },
      { num: 130, text: "    while (cursor < input.length && /[a-zA-Z0-9_$]/.test(input[cursor])) cursor++;", flagged: true },
      { num: 131, text: "    nodes.push({ kind: 'ident', value: input.slice(start, cursor), pos: start });", flagged: true },
      { num: 132, text: "  }", flagged: true },
      { num: 133, text: "  return nodes;", flagged: true },
      { num: 134, text: "}", flagged: true },
    ],
    challengeTests: [
      { id: "idiom", label: "Common Idiom Check", hypothesis: "Is this a trivial textbook tokenizer idiom?", result: "refuted", detail: "Structural branch ordering and TokenNode signature exceed standard 6-line boilerplate threshold." },
      { id: "internal", label: "Internal Repo Reuse", hypothesis: "Did this originate from another internal org repository?", result: "refuted", detail: "No earlier internal commit found matching AST fingerprint 8c30aa." },
      { id: "alt-src", label: "Alternate Permissive Source", hypothesis: "Does an MIT/Apache-2.0 source also match identically?", result: "inconclusive", detail: "One secondary candidate found (0.64 similarity) — lower than primary source-42 (0.91)." },
      { id: "boilerplate", label: "Boilerplate Density", hypothesis: "Is >70% of lines auto-generated scaffold?", result: "refuted", detail: "Only 18% of tokens classified as generic syntax scaffolding." },
    ],
    stageLogs: [
      "Intake validated PR #418 (org/product-service@a1b2c3d4); read-only scope confirmed.",
      "Provenance Mapper linked AI session sess_94a2 → 14% local edit → commit a1b2c3d4.",
      "Similarity matched 15 lines (token+AST 0.91) vs corpus snapshot-2026-12; License marked UNKNOWN_OR_REVIEW (inferred, low confidence).",
      "IP Risk Analyst classified tier=HIGH with 7 explicit factor scores; distribution exposure flagged.",
      "Challenge Agent ran 4 adversarial checks: 3 refuted, 1 inconclusive — false-positive likelihood LOW.",
      "Verification Agent validated blob SHA-256, span ranges (120–158), corpus snapshot & policy ip-policy-7.",
      "Legal Review Orchestrator packaged evidence and routed CTIQ-2026-000184 to OSPO + IP Counsel queue.",
      "Deterministic Release Gate evaluated ip-policy-7 → awaiting human disposition.",
    ],
    lineage: [
      { id: "session", label: "AI Session", short: "sess_94a2", edgeIn: null, actor: "AI Coding Assistant", timestamp: "2026-12-30 09:12:04 UTC", hash: "sha256:94a2e8…c1f0", detail: "Session event captured via provider-neutral adapter. Prompt hash retained; raw prompt omitted per privacy policy." },
      { id: "snippet", label: "Generated Snippet", short: "lines 120–158", edgeIn: "explicit", actor: "IDE accept event", timestamp: "2026-12-30 09:12:19 UTC", hash: "sha256:4f8b12…77d9", detail: "Explicit insertion hash matches AST parser block in src/parser.ts." },
      { id: "edit", label: "Developer Edit", short: "14% delta", edgeIn: "estimated", actor: "dev@enterprise.example", timestamp: "2026-12-30 09:24:51 UTC", hash: "sha256:8c30aa…02be", detail: "Renamed helper variables and added TypeScript interface. Estimated link (0.88 confidence)." },
      { id: "commit", label: "Git Commit", short: "a1b2c3d4", edgeIn: "explicit", actor: "GitHub PR webhook", timestamp: "2026-12-30 09:31:08 UTC", hash: "blob:a1b2c3d4…5e91", detail: "Explicit parent commit hash and blob SHA-256 recorded." },
      { id: "pr", label: "Pull Request", short: "PR #418", edgeIn: "explicit", actor: "CODETRACE IQ CI", timestamp: "2026-12-30 09:33:42 UTC", hash: "job:ctiq-000184", detail: "Triggered automated 8-stage pipeline with corpus snapshot-2026-12." },
      { id: "release", label: "Release Gate", short: "ip-policy-7", edgeIn: "gap", actor: "Policy Evaluator", timestamp: "Pending review", hash: "gate:hold", detail: "Blocked pending human disposition on uncertain inferred license." },
    ],
    remediationOptions: [
      "Re-implement parser helper cleanly from internal specification",
      "Obtain legal clearance / attribution verification for source-42",
      "Isolate component behind an internal interface pending review",
    ],
    defaultDisposition: "legal_review_required",
  },
  {
    id: "debounce",
    title: "Common Debounce Utility (Challenge Cleared)",
    findingId: "CTIQ-2026-000201",
    filePath: "src/utils/debounce.ts",
    range: "4–14",
    repo: "org/web-console",
    commit: "f7e2d109",
    pr: "PR #422",
    summary: "Initially matched an external snippet, but Challenge Agent proved it is a universal 10-line idiom — Low risk.",
    aiTool: "AI Coding Assistant (session sess_11c8)",
    similarity: 0.74,
    method: "token",
    sourceRef: "corpus://approved-index/idiom-lib-9",
    corpusVersion: "snapshot-2026-12",
    licenseId: "MIT (idiom)",
    licenseType: "declared",
    licenseConfidence: "high",
    baseRisk: "Low",
    factors: [
      { name: "Similarity strength", level: "Medium" },
      { name: "Source identity confidence", level: "Low" },
      { name: "License evidence confidence", level: "High" },
      { name: "Code criticality", level: "Low" },
      { name: "Distribution context", level: "Medium" },
      { name: "Policy match", level: "Low" },
      { name: "Provenance completeness", level: "High" },
    ],
    blobSha256: "9d2f44b8c3e10987654321fedcba0987654321abcdef0123456789abcdef1104",
    metadataAvailable: true,
    codeLines: [
      { num: 4, text: "export function debounce<T extends (...args: unknown[]) => void>(fn: T, ms: number) {", flagged: true, matchNote: "74% token match · common idiom" },
      { num: 5, text: "  let timer: ReturnType<typeof setTimeout> | undefined;", flagged: true },
      { num: 6, text: "  return (...args: Parameters<T>) => {", flagged: true },
      { num: 7, text: "    clearTimeout(timer);", flagged: true },
      { num: 8, text: "    timer = setTimeout(() => fn(...args), ms);", flagged: true },
      { num: 9, text: "  };", flagged: true },
      { num: 10, text: "}", flagged: true },
    ],
    challengeTests: [
      { id: "idiom", label: "Common Idiom Check", hypothesis: "Is this a textbook TypeScript debounce utility?", result: "confirmed", detail: "Matches 180+ independent public examples identically; standard functional idiom." },
      { id: "internal", label: "Internal Repo Reuse", hypothesis: "Did a similar helper exist internally?", result: "confirmed", detail: "Equivalent pattern present in org/shared-ui (2023)." },
      { id: "alt-src", label: "Alternate Permissive Source", hypothesis: "Are multiple MIT/CC0 references identical?", result: "confirmed", detail: "14 permissive sources match at equivalent token score (0.74)." },
      { id: "boilerplate", label: "Boilerplate Density", hypothesis: "Is this minimal standard library glue?", result: "confirmed", detail: "6 executable lines using only setTimeout/clearTimeout." },
    ],
    stageLogs: [
      "Intake validated PR #422 (org/web-console@f7e2d109).",
      "Provenance Mapper linked AI session sess_11c8 explicitly to debounce.ts.",
      "Similarity returned token match (0.74) against idiom-lib-9; declared license MIT.",
      "IP Risk Analyst scored initial factors before Challenge review.",
      "Challenge Agent CONFIRMED common idiom across 14+ alternate permissive sources — false-positive likelihood HIGH.",
      "Verification Agent confirmed SHA-256 hash, spans, and corpus snapshot-2026-12.",
      "Sampled informational queue notified; no legal escalation required under ip-policy-7.",
      "Deterministic Release Gate evaluated ip-policy-7 → ALLOW (informational, evidence logged).",
    ],
    lineage: [
      { id: "session", label: "AI Session", short: "sess_11c8", edgeIn: null, actor: "AI Coding Assistant", timestamp: "2026-12-30 10:02:11 UTC", hash: "sha256:11c8aa…9a01", detail: "Captured session event with explicit timestamp." },
      { id: "snippet", label: "Generated Snippet", short: "lines 4–10", edgeIn: "explicit", actor: "IDE accept event", timestamp: "2026-12-30 10:02:18 UTC", hash: "sha256:9d2f44…1104", detail: "6-line debounce helper accepted directly." },
      { id: "edit", label: "Developer Edit", short: "0% delta", edgeIn: "explicit", actor: "dev@enterprise.example", timestamp: "2026-12-30 10:04:01 UTC", hash: "sha256:9d2f44…1104", detail: "Unmodified from suggestion — exact SHA-256 match." },
      { id: "commit", label: "Git Commit", short: "f7e2d109", edgeIn: "explicit", actor: "GitHub PR webhook", timestamp: "2026-12-30 10:06:15 UTC", hash: "blob:f7e2d109…2a10", detail: "Explicitly linked to branch feat/search-debounce." },
      { id: "pr", label: "Pull Request", short: "PR #422", edgeIn: "explicit", actor: "CODETRACE IQ CI", timestamp: "2026-12-30 10:07:03 UTC", hash: "job:ctiq-000201", detail: "Challenge Agent downgraded noise automatically with counter-evidence attached." },
      { id: "release", label: "Release Gate", short: "ALLOW", edgeIn: "explicit", actor: "Policy Evaluator", timestamp: "2026-12-30 10:07:14 UTC", hash: "gate:allow", detail: "Allowed with informational log under ip-policy-7." },
    ],
    remediationOptions: [
      "No rewrite required — keep evidence record attached to PR #422",
      "Optionally reuse org/shared-ui debounce helper for internal consistency",
    ],
    defaultDisposition: "informational_allowed",
  },
  {
    id: "missing",
    title: "Missing AI Telemetry (Fail-Closed Unknown)",
    findingId: "CTIQ-2026-000219",
    filePath: "src/crypto/hash.ts",
    range: "22–49",
    repo: "org/payments-core",
    commit: "c0ffee42",
    pr: "PR #431",
    summary: "AI session metadata unavailable and corpus scan incomplete. Never shown as cleared — fails closed as Unknown.",
    aiTool: "Unavailable (no adapter telemetry)",
    similarity: 0.0,
    method: "incomplete",
    sourceRef: "corpus://unavailable",
    corpusVersion: "snapshot-pending",
    licenseId: "UNAVAILABLE",
    licenseType: "missing",
    licenseConfidence: "low",
    baseRisk: "Unknown",
    factors: [
      { name: "Similarity strength", level: "Unknown" },
      { name: "Source identity confidence", level: "Unknown" },
      { name: "License evidence confidence", level: "Unknown" },
      { name: "Code criticality", level: "High" },
      { name: "Distribution context", level: "High" },
      { name: "Policy match", level: "Unknown" },
      { name: "Provenance completeness", level: "Low" },
    ],
    blobSha256: "deadbeef0000111122223333444455556666777788889999aaaabbbbcccc0029",
    metadataAvailable: false,
    codeLines: [
      { num: 22, text: "export function deriveKey(seed: Uint8Array, salt: Uint8Array): Uint8Array {", flagged: true, matchNote: "Coverage gap · metadata unavailable" },
      { num: 23, text: "  const combined = new Uint8Array(seed.length + salt.length);", flagged: true },
      { num: 24, text: "  combined.set(seed, 0);", flagged: true },
      { num: 25, text: "  combined.set(salt, seed.length);", flagged: true },
      { num: 26, text: "  return simpleMix(combined);", flagged: true },
      { num: 27, text: "}", flagged: true },
    ],
    challengeTests: [
      { id: "idiom", label: "Common Idiom Check", hypothesis: "Can we verify this is a safe idiom without corpus?", result: "inconclusive", detail: "Corpus snapshot unavailable — cannot rule out external source match." },
      { id: "internal", label: "Internal Repo Reuse", hypothesis: "Does an internal commit exist?", result: "inconclusive", detail: "AI session metadata missing; origin cannot be reconstructed." },
      { id: "alt-src", label: "Alternate Permissive Source", hypothesis: "Can alternate license evidence be checked?", result: "inconclusive", detail: "Blocked by incomplete scan coverage." },
      { id: "boilerplate", label: "Boilerplate Density", hypothesis: "Is this auto-generated scaffold?", result: "refuted", detail: "Cryptographic helper is high-criticality code; requires explicit verification." },
    ],
    stageLogs: [
      "Intake received PR #431 (org/payments-core@c0ffee42) — WARNING: no AI-tool telemetry header.",
      "Provenance Mapper marked origin edge as GAP (missing metadata never fabricated).",
      "Similarity aborted: approved corpus index timed out; marked incomplete.",
      "IP Risk Analyst classified tier=UNKNOWN (coverage gap — NEVER shown as cleared).",
      "Challenge Agent recorded inconclusive results due to missing corpus evidence.",
      "Verification Agent FAILED CLOSED: corpus snapshot missing, provenance incomplete.",
      "Escalated to Engineering Lead + Platform Admin for rescan or documented exception.",
      "Deterministic Release Gate evaluated ip-policy-7 → BLOCK (fail-closed policy).",
    ],
    lineage: [
      { id: "session", label: "AI Session", short: "unavailable", edgeIn: null, actor: "Missing telemetry", timestamp: "Not recorded", hash: "gap:no-session", detail: "Origin event unavailable. CODETRACE IQ marks this explicitly as missing — never fabricates metadata." },
      { id: "snippet", label: "Code Fragment", short: "lines 22–27", edgeIn: "gap", actor: "Unknown insertion", timestamp: "Unknown", hash: "sha256:dead…0029", detail: "Fragment introduced without session link." },
      { id: "edit", label: "Developer Edit", short: "untracked", edgeIn: "gap", actor: "dev@enterprise.example", timestamp: "2026-12-30 11:14:02 UTC", hash: "sha256:dead…0029", detail: "No parent AI generation record available." },
      { id: "commit", label: "Git Commit", short: "c0ffee42", edgeIn: "explicit", actor: "GitHub PR webhook", timestamp: "2026-12-30 11:15:30 UTC", hash: "blob:c0ffee42…8812", detail: "Git commit itself is explicitly recorded." },
      { id: "pr", label: "Pull Request", short: "PR #431", edgeIn: "explicit", actor: "CODETRACE IQ CI", timestamp: "2026-12-30 11:16:04 UTC", hash: "job:ctiq-000219", detail: "Flagged as coverage gap because corpus snapshot could not be verified." },
      { id: "release", label: "Release Gate", short: "FAIL-CLOSED", edgeIn: "gap", actor: "Policy Evaluator", timestamp: "Blocked", hash: "gate:unknown-block", detail: "Policy fails closed on Unknown findings. Owner must rescan or document a time-bound exception." },
    ],
    remediationOptions: [
      "Reconnect approved corpus index and trigger a full rescan",
      "Document code origin manually (if human-authored) with peer attestation",
      "Request a time-bound, owner-approved policy exception if urgent",
    ],
    defaultDisposition: "rescan_required",
  },
];
