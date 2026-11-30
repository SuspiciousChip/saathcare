# SaathCare Backend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a tested Node.js/TypeScript HTTP API for text check-ins, deterministic care-task extraction, dashboard reads, and task assignment/completion.

**Architecture:** A standalone Express API keeps transport concerns separate from pure extraction and application services. An in-memory repository makes the MVP immediately usable; the repository interface is the seam the AWS teammate can replace with DynamoDB without changing the frontend API.

**Tech Stack:** Node.js 20+, TypeScript, Express, Zod, Vitest, Supertest

**Spec:** `docs/superpowers/specs/2026-11-30-saathcare-mvp-design.md`

## Global Constraints

- SaathCare coordinates family support and must not diagnose, triage, or recommend treatment.
- Use fictional demonstration data only.
- The backend is TypeScript running on Node.js.
- Urgent phrases create a visible urgent flag and emergency-support message, not medical advice.
- Deterministic extraction must remain the dependable fallback even if Bedrock is added later.
- Never commit credentials or `.env` files.

## Review Focus

- Empty or whitespace-only check-ins must return HTTP 400 and create no records (Task 3 test).
- Check-ins longer than 2,000 characters must return HTTP 400 and create no records (Task 3 test).
- Urgent-term matching must be case-insensitive and must not provide a diagnosis (Task 1 test).
- A single check-in containing medication and appointment language must create both task categories without duplicates (Task 1 test).
- Unknown task IDs and invalid status/assignee patches must return HTTP 404/400 without mutating other tasks (Task 3 test).

---

### Task 1: Project Scaffold and Care Extraction

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vitest.config.ts`
- Create: `src/domain/types.ts`
- Create: `src/domain/extract-care-needs.ts`
- Test: `tests/domain/extract-care-needs.test.ts`

**Interfaces:**
- Consumes: a normalized free-text check-in.
- Produces: `extractCareNeeds(text: string): ExtractionResult`, where `ExtractionResult` contains `urgent: boolean`, `urgentMatches: string[]`, and unique `TaskSuggestion[]` values with `title`, `category`, and `dueText`.

- [ ] **Step 1: Add the TypeScript/Vitest scaffold and a failing extraction test**

Test that the prepared demo text creates exactly one `medication` suggestion, one `appointment` suggestion, detects `chest pain` case-insensitively, and returns no diagnosis or treatment text. Add separate tests for ordinary household language and duplicate medicine keywords.

- [ ] **Step 2: Run the extraction test and verify RED**

Run: `npm test -- tests/domain/extract-care-needs.test.ts`

Expected: FAIL because `extractCareNeeds` does not exist.

- [ ] **Step 3: Implement the minimal extraction types and rules**

Implement `extractCareNeeds(text: string): ExtractionResult` with case-insensitive rules for:

- urgent: `chest pain`, `difficulty breathing`, `fell`, `unconscious`, `severe bleeding`;
- medication: `medicine`, `medication`, `tablet`, `refill`;
- appointment: `doctor`, `appointment`, `visit`, `check-up`, `checkup`;
- household: `grocery`, `groceries`, `household`.

Return at most one suggestion per category.

- [ ] **Step 4: Run the extraction test and full suite and verify GREEN**

Run: `npm test`

Expected: all tests pass with no warnings.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tsconfig.json vitest.config.ts src/domain tests/domain
git commit -m "feat: add deterministic care extraction"
```

### Task 2: Check-In Service and Repository Boundary

**Files:**
- Create: `src/repositories/care-repository.ts`
- Create: `src/repositories/in-memory-care-repository.ts`
- Create: `src/services/care-service.ts`
- Test: `tests/services/care-service.test.ts`

**Interfaces:**
- Consumes: `extractCareNeeds(text)` from Task 1.
- Produces: `CareRepository`, `InMemoryCareRepository`, and `CareService` methods `createCheckIn`, `getDashboard`, and `updateTask`.

- [ ] **Step 1: Write failing service tests**

Test that `createCheckIn({author, text})` saves a check-in, creates all extracted tasks linked by `checkInId`, and returns an urgent support message only when `urgent` is true. Test that `updateTask(id, patch)` can set `assignee` and change `status` between `open` and `completed`. Test newest-first dashboard ordering and summary counts.

- [ ] **Step 2: Run the service tests and verify RED**

Run: `npm test -- tests/services/care-service.test.ts`

Expected: FAIL because the repository and service do not exist.

- [ ] **Step 3: Implement the repository contract and in-memory adapter**

Define async repository methods for saving/listing check-ins and tasks and updating one task. Generate IDs with `crypto.randomUUID()` and return copies so callers cannot mutate stored state accidentally.

- [ ] **Step 4: Implement the service**

Implement:

- `createCheckIn(input: CreateCheckInInput): Promise<CreateCheckInResult>`;
- `getDashboard(): Promise<Dashboard>`;
- `updateTask(id: string, patch: UpdateTaskInput): Promise<CareTask | null>`.

Use this exact urgent message: `This update may need immediate attention. Contact local emergency services or a trusted person now.`

- [ ] **Step 5: Run the service tests and full suite and verify GREEN**

Run: `npm test`

Expected: all tests pass.

- [ ] **Step 6: Commit**

```bash
git add src/repositories src/services tests/services
git commit -m "feat: add check-in and task service"
```

### Task 3: HTTP API and Frontend Contract

**Files:**
- Create: `src/app.ts`
- Create: `src/server.ts`
- Test: `tests/api/care-api.test.ts`
- Create: `.env.example`
- Modify: `README.md`

**Interfaces:**
- Consumes: `CareService` from Task 2.
- Produces: Express `createApp(service?: CareService): Express` and these JSON endpoints:
  - `POST /api/check-ins` -> HTTP 201 `{ checkIn, tasks, urgentMessage }`;
  - `GET /api/dashboard` -> HTTP 200 `{ checkIns, tasks, summary }`;
  - `PATCH /api/tasks/:id` -> HTTP 200 `{ task }`;
  - `GET /health` -> HTTP 200 `{ status: "ok" }`.

- [ ] **Step 1: Write failing API tests**

Cover the successful demo journey plus HTTP 400 for blank text, text over 2,000 characters, missing author, empty patch, invalid status, and blank assignee. Cover HTTP 404 for an unknown task ID. Verify invalid requests do not change dashboard counts.

- [ ] **Step 2: Run the API tests and verify RED**

Run: `npm test -- tests/api/care-api.test.ts`

Expected: FAIL because `createApp` does not exist.

- [ ] **Step 3: Implement validation and routes**

Use Zod schemas with trimmed `author` length 1-80, trimmed `text` length 1-2,000, optional trimmed `assignee` length 1-80, and status enum `open | completed`. Enable JSON parsing and CORS through a small explicit middleware; never echo stack traces to clients.

- [ ] **Step 4: Add the server entry point and npm scripts**

Provide `dev`, `build`, `start`, `test`, and `typecheck` scripts. Listen on `PORT`, defaulting to `3001`.

- [ ] **Step 5: Document setup and exact request/response examples**

Update `README.md` with installation, commands, endpoint examples, the repository-adapter handoff for DynamoDB, and the medical-safety boundary. Add `.env.example` containing only `PORT=3001`.

- [ ] **Step 6: Run all verification commands**

Run: `npm test && npm run typecheck && npm run build`

Expected: all commands exit 0 with no test failures or TypeScript errors.

- [ ] **Step 7: Commit**

```bash
git add src tests README.md .env.example package.json package-lock.json
git commit -m "feat: expose SaathCare backend API"
```

### Task 4: End-to-End Smoke Check and Handoff

**Files:**
- Modify: `docs/superpowers/plans/2026-11-30-saathcare-backend.md`

**Interfaces:**
- Consumes: built server and endpoint contract from Task 3.
- Produces: verified commands and frontend/AWS handoff notes.

- [ ] **Step 1: Start the built server and exercise the real HTTP flow**

Submit the prepared demo check-in, fetch the dashboard, complete one returned task, and fetch the dashboard again. Verify the urgent flag, two task categories, and updated summary counts.

- [ ] **Step 2: Check repository hygiene**

Run: `git status --short`, `git diff --check`, and a tracked-file scan confirming `.env`, `node_modules`, `.next`, and `tmp` are not committed.

- [ ] **Step 3: Record the verified API contract for teammates**

Mark completed plan checkboxes and add a short handoff note with the development base URL (`http://localhost:3001`) and the `CareRepository` location for the DynamoDB adapter.

- [ ] **Step 4: Commit**

```bash
git add docs/superpowers/plans/2026-11-30-saathcare-backend.md
git commit -m "docs: add backend integration handoff"
```
