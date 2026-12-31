# CODETRACE IQ — Website Plan & Design (Approval Gate №1)

> **Status: APPROVED (Option A: Vite+React+TS, transparent logo, light hero/dark sections) — Stage 1 Introduction page BUILT & verified. Next approval needed before Stage 2 (full app per GOD Prompt).**
> Sequence: Understand → Constrain → Decompose → Plan → Alternatives → Execute → Challenge → Final Gate
> This document covers Understand → Alternatives. Execute starts only after your approval.

Sources read in full: `CodeTrace_IQ_PRD.docx` (§§1–17, Appendices A–C, Figure 1) and
`CODETRACE_IQ_GOD_Build_Prompt.docx` (§§A–L).

---

## 1. UNDERSTAND — what the PRD actually says

**Product:** Enterprise AI-generated code IP & provenance intelligence.
**Tagline:** *Know the Origin. Clear the Risk.*
**Promise:** Turn opaque AI-assisted code into auditable, reviewable provenance evidence.

**Core problem (§2):** AI assistants create code of unknown origin → ownership/audit risk,
license contamination, no consistent record of AI tool use, review happens too late,
legal teams lack technical context, false positives overwhelm teams.

**Non-goals — hard constraints on all website copy (§3, §16, Appendix C):**
- Never claim to determine legal ownership, infringement, authorship, or license compatibility.
- Never present a finding as "legally cleared" — distinguish *no issue detected* /
  *provenance verified* / *legal clearance granted* (only counsel grants the last).
- Risk is a decision aid, not a legal probability; show score *factors*, never one misleading number.
- No training on customer code without explicit opt-in. Agents recommend; policy + humans decide.

**Personas (§4):** Developer · Engineering Lead · OSPO/Compliance · Product/IP Counsel ·
Release Manager · Platform Administrator.

**P0 capabilities (§5, FR-01…FR-16):** source ingestion, AI-session provenance capture,
human/AI lineage, fingerprinting (token + AST), corpus matching, license intelligence,
explainable risk classification, **Challenge Agent**, **Verification Agent**, human review queues,
release gate (block/warn/allow), evidence packets (PDF/JSON/CSV), RBAC/SSO, audit.

**Agentic architecture (§6):** 10 bounded specialist agents under a *deterministic* orchestrator:
Intake & Context → Provenance Mapper → Code Similarity → License & Obligation → IP Risk Analyst →
Challenge → Verification → Remediation Advisor → Legal Review Orchestrator → Release Gate
(+ Audit & Learning logging everything).

**End-to-end workflow (§7 / Figure 1):** 11 steps from PR-open to evidence packet, summarised in
the PRD figure as 8 stages: **Ingest → Trace → Identify → Assess → Challenge → Verify → Review → Gate**.

**Risk matrix (§8):** Critical / High / Medium / Low / **Unknown** (missing evidence ≠ cleared).

**Success targets (§3, pilot):** precision ≥85% · provenance coverage ≥90% · PR scan P95 <5 min ·
evidence completeness ≥95% · FP ≤15% · 100% decisions audited. *These are targets, cited as such — never as achieved results.*

**Roadmap (§14):** Phase 0 Discovery → 1 MVP (8–12 wks) → 2 Enterprise workflow → 3 Intelligence scale → 4 Continuous assurance.
**Final Gate (§17):** G1 scope · G2 detection quality · G3 evidence integrity · G4 security/privacy · G5 legal governance · G6 operations · G7 release control · G8 pilot acceptance.

### ⚠️ Conflict flagged: PRD/GOD Prompt vs. your instruction
The GOD Prompt (§A/§K) says *"do not pause for approval, build the full-stack app now, no mockups."*
Your instruction overrides it: **approval first, and Stage 1 = Introduction page only.**
The full application (auth, DB, scanners, agents) is a later, separately-approved phase.
This plan keeps every GOD §D module mapped (traceability §9 below) so nothing is lost.

---

## 2. CONSTRAIN — scope of Stage 1

| In scope (Stage 1) | Out of scope (later approvals) |
|---|---|
| Interactive Introduction page (single route) | Auth, workspace, DB, API |
| Branding from supplied logo (borderless, integrated) | Real scanning / similarity engine |
| Flows, pipelines, comparison table, diagrams, example evidence | Live Git/AI-tool connectors |
| Illustrative example finding — **labelled "illustrative"** | Any fabricated metrics/results |
| Responsive, WCAG 2.2 AA-oriented, keyboard-accessible | Legal conclusions of any kind |

**Copy rule:** every metric labelled *pilot target*, every example labelled *illustrative*,
disclaimer (Appendix C) visible in footer and near risk/gate sections.

---

## 3. DECOMPOSE — page structure (section by section)

1. **Sticky header** — shield-only logo crop (transparent) + "CODETRACE IQ" wordmark in HTML text;
   nav links: Pipeline · Traditional vs Agentic · Agents · Risk · Evidence · Roadmap. CTA: "See the flow".
2. **Hero** — full logo lockup (transparent PNG, blends into page background = "inbuilt, no patch/border");
   headline *"Know the Origin. Clear the Risk."*, subline from §1 promise, two CTAs:
   *Explore the pipeline* / *Traditional vs Agentic*. Trust chips: Evidence-first · Privacy by design · Human legal judgment.
3. **Problem** — the 5 pain-point → impact → response rows (§2) as an interactive table/cards.
4. **Pipeline (interactive centrepiece №1)** — 8-stage clickable stepper (rebuilt as crisp HTML/SVG,
   *not* the low-res PRD figure pasted in): Ingest → Trace → Identify → Assess → Challenge → Verify → Review → Gate.
   Click/keyboard a stage → detail panel: what happens, which agent, input/output, evidence produced.
   Auto-plays with pause control. Below: the full 11-step workflow (§7) condensed trail.
5. **Traditional vs Agentic (interactive centrepiece №2)** — side-by-side comparison (details §4).
6. **Agents** — 10 agent cards (§6): responsibility + output/control. Click → detail drawer.
   Emphasis: agents advise, deterministic policy + humans decide.
7. **Risk model** — click Critical/High/Medium/Low/Unknown → trigger, system action, human required (§8).
   Factor chips: similarity · source confidence · license confidence · criticality · distribution · policy · completeness.
8. **Provenance lineage flow** — SVG diagram: AI session → snippet → developer edit → commit → PR → release (§12),
   with explicit vs inferred link labels.
9. **Evidence packet (illustrative)** — tabs: Finding JSON (Appendix B, labelled illustrative) ·
   Lifecycle (Appendix A status chain) · What's inside a packet (§5 FR-12).
10. **Who it's for** — 6 persona tabs (§4): need → key actions.
11. **Architecture & security** — layered diagram (§10) + security/privacy principles (§11) as checklist.
12. **Targets & roadmap** — pilot-targets table (§3) + Phase 0–4 timeline (§14).
13. **Final Gate strip** — G1–G8 (§17) as a checklist graphic; footer with Appendix C disclaimer.

---

## 4. Traditional vs Agentic — comparison content (from PRD, not invented)

| Dimension | Traditional approach | CODETRACE IQ (agentic) |
|---|---|---|
| When review happens | Late — pre-release / audit | Early — IDE & PR, before merge (§2, §7) |
| What is scanned | Declared packages/dependencies | Generated/copied fragments, prompt & session metadata, edits, repo history (FR-01–03) |
| Origin evidence | SBOM / package manifest | Line/block provenance graph, hashes, timestamps, confidence (FR-03, §9) |
| Similarity method | Package/version match | Token fingerprints + AST-aware, exact spans retained (FR-04) |
| License handling | Declared license of packages | Declared vs inferred separated, obligation mapping, uncertainty kept (FR-06) |
| False positives | Manual triage, alert fatigue | Challenge Agent tests alternate explanations; dedupe + feedback tuning (FR-08, §2) |
| Evidence check | None / ad-hoc | Verification Agent: hashes, spans, corpus version, fail-closed (FR-09) |
| Decision | Human reads reports, ad-hoc | Deterministic policy gate (block/warn/allow) + scoped, expiring exceptions (FR-11) |
| Legal review | Gets a scanner PDF, lacks context | Evidence packet: ranges, hashes, model metadata, policy version, chain of custody (FR-12) |
| Audit trail | Ticket history | Immutable audit events on 100% of decisions (§3, §9) |

Rendered as: toggleable split view (Traditional | Agentic) + full comparison table beneath it. *Row-for-row, PRD-sourced.*

---

## 5. PLAN — design system & logo treatment

**Logo problem:** supplied PNG is 1536×1024 RGB on near-white — a rectangle if pasted raw.
**Solution (no border, truly inbuilt):**
1. Script-process once: near-white → transparent alpha; trim whitespace.
2. Produce two assets: (a) full lockup for hero on light background, (b) shield-only crop for header + favicon.
3. Hero background = same near-white (`#FFFFFF`→`#F4F8FF` gradient), so the transparent logo melts into the page.
   On dark header: shield crop + HTML wordmark in white — always crisp, never a white box.

**Tokens (sampled from logo):** navy `#06182E` · deep blue `#0B3D91`-family · cyan `#22B8F0` ·
violet `#7C3AED`-family · gradient cyan→violet for accents only · risk colours: Critical `#DC2626`,
High `#EA580C`, Medium `#D97706`, Low `#16A34A`, Unknown `#64748B` (always paired with label+icon, never colour alone).

**Type:** system sans stack (no web-font dependency) — semibold/bold display, tabular numbers in tables.
**Layout:** max-width 1200px, sticky header, generous whitespace, tables collapse to stacked cards on mobile.
**Motion:** pipeline stage transitions + scan-progress shimmer only; `prefers-reduced-motion` respected.
**Accessibility:** semantic landmarks, focus-visible styles, stepper as real buttons with `aria-selected`,
comparison toggle labelled, all diagrams have text equivalents (the tables *are* the text equivalents).

**Proposed structure (if Option A approved):**
```
index.html / src/…        (per stack choice below)
public/logo-lockup.png    (transparent, processed)
public/logo-shield.png    (transparent crop)
src/sections/ Hero, Problem, Pipeline, Comparison, Agents, Risk, Lineage, Evidence, Personas, Architecture, Roadmap, Footer
src/data/content.ts       (all copy/data in one place — PRD-sourced, keeps components dumb)
```

---

## 6. ALTERNATIVES — pick one (approval question)

- **A. Vite + React + TypeScript, custom CSS tokens, no backend** *(recommended)*
  Component-per-section, data-driven; same stack the full GOD-Prompt app will need later,
  so Stage 1 becomes the app shell instead of a throwaway. Small dep cost, big head start.
- **B. Single static `index.html` (vanilla HTML/CSS/JS)**
  Zero build/deps, fastest to demo; but interactive tabs/stepper become hand-rolled state,
  and it gets thrown away when the real app starts. Good only if this page must live standalone.
- **C. Next.js full-stack now (per GOD Prompt literally)**
  Skipped as recommended path — contradicts "first build the Introduction page"; auth/DB/scanner scope before design approval
  is exactly the risk this gate exists to prevent.

## 7. EXECUTE (only after approval) — slice order
1. Process logo assets + design tokens → 2. Hero/header skeleton → 3. Pipeline stepper →
4. Comparison split-view + table → 5. Risk explorer + agents grid → 6. Lineage SVG, evidence tabs,
personas, architecture, roadmap, footer → 7. Responsive + a11y pass → 8. Build + screenshot verify.

## 8. CHALLENGE — risks already identified
- **Legal overclaim in copy** → mitigated by §2 copy rule + disclaimer placement.
- **Agents sound autonomous** → every agent card states "advises; humans/policy decide" (§6).
- **Fake-looking metrics** → targets labelled; example finding labelled illustrative.
- **Logo white-box / dark-header illegibility** → transparency processing + shield-crop strategy (§5).
- **Scope creep into the full app** → Stage-1 boundary (§2) is the gate contract.

## 9. TRACEABILITY (PRD → Stage 1 page)
FR-01–03 → Pipeline + Lineage · FR-04–06 → Pipeline stages + Comparison · FR-07 → Risk explorer ·
FR-08/09 → Challenge/Verify stages + Agents · FR-10/11 → Review/Gate stages + Risk matrix ·
FR-12 → Evidence section · FR-13–16 → Roadmap/Architecture notes (full build later) ·
§17 G1–G8 → Final Gate strip. *Deferreditems are shown as roadmap, never faked as built.*

## 10. FINAL GATE for Stage 1 (definition of done)
Page builds clean · logo borderless on light hero + dark header · pipeline stepper fully
keyboard-operable · comparison table complete (10 rows) · disclaimer visible · responsive at
375px / 768px / 1280px · screenshot-verified · zero legal-determination language anywhere.

---
*Next action: your approval (stack A/B/C + go/no-go) → then Execute §7.*
