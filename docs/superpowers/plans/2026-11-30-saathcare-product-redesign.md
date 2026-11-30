# SaathCare Product Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the seeded hackathon demo with a polished, product-first SaathCare care workspace that contains only user-entered data.

**Architecture:** Keep the existing Next.js App Router and Node.js route handlers, but make the shared care store empty by default and remove local-demo branching from the primary UI. Recompose the page from focused product components: a compact header, check-in-first opening, honest empty dashboard, live task workspace, and small technical disclosure.

**Tech Stack:** Next.js 16, React 19, TypeScript, Tailwind CSS 4, Lucide React, Vitest

**Spec:** `docs/superpowers/specs/2026-11-30-saathcare-product-redesign.md`

## Global Constraints

- Fresh state contains no fabricated people, check-ins, tasks, counts, latency, testimonials, or outcomes.
- Preserve the working check-in, urgent detection, task generation, assignment, completion, and reopening behaviors.
- Keep the main product surface distinct from the future hackathon landing page.
- Do not claim AWS persistence is already integrated; describe it only as the next integration.
- Reserve red for real urgency and provide text/icon cues in addition to color.
- Keep keyboard access, visible focus, reduced-motion support, 44px mobile targets, and no horizontal overflow.
- Avoid violet/lavender, excessive pills, nested card grids, generic gradients, and decorative scroll animation.

## Review Focus

- A fresh browser and fresh server must show a useful zero state with all counts at zero and no implied family activity; pinned in Task 1 tests.
- A check-in that creates no task must still appear clearly without leaving the workspace looking broken; pinned in Task 3 component behavior and Task 4 browser verification.
- Long parent names, cities, and check-in text must wrap without overflow at 390px and 320px; pinned in Task 4 responsive verification.
- Backend unavailability must produce an honest recoverable state rather than silently switching to fabricated local content; pinned in Task 2 tests.
- An urgent check-in with generated tasks must remain visually urgent after filtering, assignment, and completion; pinned in Task 3 workflow tests and Task 4 visual verification.

---

## File Structure

- `src/lib/care-engine.ts`: deterministic extraction and empty-store factory; no UI/demo constants.
- `src/lib/server-store.ts`: request-time in-memory persistence using the empty-store factory.
- `src/lib/api.ts`: same-origin API client and honest failure behavior; no seeded demo reset.
- `src/app/page.tsx`: page orchestration and live data state only.
- `src/components/ProductHeader.tsx`: wordmark, real service state, and technical-details action.
- `src/components/CareWorkspaceIntro.tsx`: first-viewport product explanation and workflow cue.
- `src/components/CheckInComposer.tsx`: real check-in form and extraction preview without presets.
- `src/components/FamilyDashboard.tsx`: real summaries, zero states, history, and task controls.
- `src/components/TechnicalDisclosure.tsx`: shipped-versus-planned technical facts.
- `src/app/globals.css`: product tokens, typography, focus, restrained motion, and responsive surface rules.
- `tests/lib/care-engine.test.ts`: empty-store and extraction behavior.
- `tests/lib/api-client.test.ts`: same-origin client and failure behavior.
- `tests/api/backend-routes.test.ts`: zero-state and full workflow route behavior.
- `tests/components/product-surface.test.tsx`: product-surface content and removal of demo-only controls.

### Task 1: Remove Fabricated State at the Source

**Files:**
- Modify: `src/lib/care-engine.ts`
- Modify: `src/lib/server-store.ts`
- Modify: `tests/api/backend-routes.test.ts`
- Create: `tests/lib/care-engine.test.ts`

**Interfaces:**
- Produces: `createEmptyCareData(): { checkIns: CheckIn[]; tasks: CareTask[] }`
- Preserves: `analyzeCheckInText(text: string): ExtractionPreview`
- Preserves: `computeDashboard(checkIns: CheckIn[], tasks: CareTask[]): DashboardResponse`

- [ ] **Step 1: Write failing empty-state tests**

Assert `createEmptyCareData()` returns new empty arrays on each call and `GET /api/dashboard` returns zero counts with empty `checkIns` and `tasks` before any mutation.

- [ ] **Step 2: Run the focused tests and verify failure**

Run: `npm test -- --run tests/lib/care-engine.test.ts tests/api/backend-routes.test.ts`

Expected: FAIL because `createEmptyCareData` does not exist and the server store is seeded.

- [ ] **Step 3: Replace seeded factory and constants**

Delete `FAMILY_MEMBERS`, `DEMO_CHECK_IN`, `PRESET_CHECK_INS`, and `createInitialSeedData`. Add `createEmptyCareData` and update `getStore()` to initialize from it.

- [ ] **Step 4: Run focused tests**

Run: `npm test -- --run tests/lib/care-engine.test.ts tests/api/backend-routes.test.ts`

Expected: PASS with zero-state and existing workflow assertions.

- [ ] **Step 5: Commit**

```bash
git add src/lib/care-engine.ts src/lib/server-store.ts tests/lib/care-engine.test.ts tests/api/backend-routes.test.ts
git commit -m "refactor: start SaathCare with real empty state"
```

### Task 2: Simplify the Client to the Real Node API

**Files:**
- Modify: `src/lib/api.ts`
- Modify: `tests/lib/api-client.test.ts`
- Modify: `src/app/page.tsx`
- Delete: demo-reset and engine-mode branches from `src/components/HeaderBar.tsx` or replace the component in Task 3.

**Interfaces:**
- Produces: `checkBackendHealth(): Promise<{ ok: boolean }>`
- Preserves: `fetchDashboard(): Promise<{ data: DashboardResponse; log: ApiLogEntry }>`
- Preserves: `submitCheckIn(input): Promise<SubmitCheckInResult>`
- Preserves: `updateTask(taskId, patch): Promise<UpdateTaskResult>`

- [ ] **Step 1: Write failing API-client tests**

Assert all client calls use relative same-origin `/api` URLs, no function writes or restores `saathcare_demo_state_v1`, health has no fabricated latency field, and failed dashboard requests reject with a useful error.

- [ ] **Step 2: Run the focused test and verify failure**

Run: `npm test -- --run tests/lib/api-client.test.ts`

Expected: FAIL on demo-storage and latency assertions.

- [ ] **Step 3: Remove local-demo branching**

Remove `STORAGE_KEY`, local state helpers, `resetLocalDemoState`, boolean remote arguments, fabricated latency, engine mode switching, and automatic fallback to seeded local data. Keep request logging if the technical drawer still consumes it.

- [ ] **Step 4: Update page orchestration**

Make `page.tsx` load the real API once, expose an honest unavailable/error state, and refresh dashboard data after successful check-in or task mutation without engine-mode state.

- [ ] **Step 5: Run focused tests and typecheck**

Run: `npm test -- --run tests/lib/api-client.test.ts && npm run typecheck`

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/api.ts src/app/page.tsx tests/lib/api-client.test.ts
git commit -m "refactor: use the real SaathCare API only"
```

### Task 3: Rebuild the Product Surface

**Files:**
- Create: `src/components/ProductHeader.tsx`
- Create: `src/components/CareWorkspaceIntro.tsx`
- Create: `src/components/TechnicalDisclosure.tsx`
- Modify: `src/components/CheckInComposer.tsx`
- Modify: `src/components/FamilyDashboard.tsx`
- Modify: `src/components/UrgentAlertBanner.tsx`
- Modify: `src/components/ApiContractDrawer.tsx`
- Modify: `src/app/page.tsx`
- Delete: `src/components/WhatsAppComparisonSection.tsx`
- Delete: `src/components/ArchitectureRoadmapSection.tsx`
- Replace or delete: `src/components/HeaderBar.tsx`
- Create: `tests/components/product-surface.test.tsx`

**Interfaces:**
- `ProductHeader` consumes `{ healthOk: boolean; onOpenTechnicalDetails(): void }`.
- `CheckInComposer` consumes `{ onSubmit(input): Promise<void>; isSubmitting: boolean }`.
- `FamilyDashboard` consumes real `DashboardResponse` plus assignment/status callbacks and must render explicit empty states.
- `TechnicalDisclosure` distinguishes implemented Node/in-memory behavior from planned AWS persistence.

- [ ] **Step 1: Write failing product-surface tests**

Assert the rendered surface includes “Record a check-in,” the three-step workflow language, zero-state guidance, and the factual WhatsApp distinction; assert it excludes preset/demo controls, “WhatsApp vs. SaathCare,” the AWS roadmap tab, fake family names, fake latency, and engine toggles.

- [ ] **Step 2: Run the component test and verify failure**

Run: `npm test -- --run tests/components/product-surface.test.tsx`

Expected: FAIL because the current page exposes demo and pitch-deck controls.

- [ ] **Step 3: Build the header and first viewport**

Implement `ProductHeader` and `CareWorkspaceIntro`; make the real `CheckInComposer` the main visual object and remove presets, typewriter demo, seeded-name affordances, and decorative audio simulation.

- [ ] **Step 4: Rebuild dashboard empty and populated states**

Remove `FAMILY_MEMBERS` dependencies. Assignment must accept a user-entered assignee string or a clear unassigned state. Provide distinct empty states for no check-ins, no open tasks, and no filter results.

- [ ] **Step 5: Replace pitch sections with technical disclosure**

Delete the comparison and roadmap tabs. Add the single factual distinction—“Chat keeps the message. SaathCare keeps the follow-up.”—and show implemented versus planned infrastructure without AWS deployment claims.

- [ ] **Step 6: Run component, API, and type tests**

Run: `npm test && npm run typecheck`

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add src/app/page.tsx src/components tests/components/product-surface.test.tsx
git commit -m "feat: rebuild the SaathCare product workspace"
```

### Task 4: Establish the Visual System and Finish Gate

**Files:**
- Modify: `src/app/globals.css`
- Modify: `src/app/layout.tsx`
- Modify: all Task 3 components as required by responsive review
- Create: `DESIGN.md`
- Create: `.impeccable/design.json`
- Create: `.impeccable/review/desktop.png`
- Create: `.impeccable/review/mobile.png`

**Interfaces:**
- Produces a responsive product surface at `/` with no separate landing-page behavior.
- Produces durable design-system documentation matching the shipped interface.

- [ ] **Step 1: Apply the approved visual contract**

Use warm off-white, deep forest ink, care-green actions, red only for urgency, strong editorial hierarchy, modest radii, visible focus, and reduced-motion behavior. Keep components on one spacing and control system.

- [ ] **Step 2: Run mechanical quality checks**

Run: `npm test && npm run typecheck && npm run lint && npm run build`

Expected: all commands exit 0 and all `/api` routes remain dynamic.

- [ ] **Step 3: Capture one batched visual review**

Run the production app and capture `/` at 1440×900 and 390×844 into `.impeccable/review/desktop.png` and `.impeccable/review/mobile.png`. Also inspect 320px for wrapping, tap size, and overflow. Include long user-entered content and an urgent workflow in the inspected states.

- [ ] **Step 4: Run the required detectors once**

Run Impeccable detect over all changed UI targets and the Anti-Slop copy/layout/finish gate against the running Next.js page. Fix mechanical findings in one batch; do not suppress findings by altering checker assets.

- [ ] **Step 5: Recapture once and request finish review**

Capture desktop and mobile after the batched fixes. Send the original request, spec, direction contract, detector findings, and both screenshots to the independent Impeccable finish reviewer. Apply one material fix batch if its disposition is `fix`.

- [ ] **Step 6: Document the shipped system**

Use the Impeccable documenter to write token-bearing `DESIGN.md` and `.impeccable/design.json` from the finished interface.

- [ ] **Step 7: Final verification and commit**

Run: `npm test && npm run typecheck && npm run lint && npm run build && git diff --check`

Expected: all commands exit 0.

```bash
git add src/app src/components src/lib tests PRODUCT.md DESIGN.md .impeccable/design.json docs/superpowers/specs/2026-11-30-saathcare-product-redesign.md
git commit -m "feat: finish SaathCare product redesign"
```
