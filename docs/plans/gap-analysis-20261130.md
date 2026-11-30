# SaathCare Round 1 Gap Analysis — 30 November 2026

## Executive summary

The core MVP workflow is working locally: a user can submit a check-in, deterministic rules detect urgent language and care categories, the API creates tasks, and family members can assign, complete, reopen, and unassign those tasks. Live API checks, validation checks, 18 automated tests, TypeScript, ESLint, and the production build pass.

The product is ready for a local demo, but not yet ready for the stated public AWS demo. The two submission blockers are durable AWS persistence and a public deployment URL. Authentication, notifications, Bedrock extraction, and voice are documented non-goals or stretch work and should not delay Round 1.

Findings: 0 critical, 2 high, 2 medium, 2 low.

## Scorecard

| Dimension | Score | Evidence |
| --- | ---: | --- |
| Spec compliance | 78% | Core check-in-to-task flow works; AWS persistence and public URL are missing. |
| Backend code quality | 88% | Validation, deterministic extraction, task updates, and automated tests pass. |
| Frontend completeness | 90% | Responsive product UI, empty/error states, task controls, urgency labels, and safety guidance exist. |
| Deployment and operations | 25% | Production build passes, but there is no deployment configuration, CI workflow, or public endpoint. |
| Architecture integrity | 82% | Frontend, route handlers, extraction, and store are separated; the in-memory store is the intended adapter boundary. |

Overall Round 1 readiness: **73%**. Local demo readiness: **95%**.

## High findings

### H1 — No durable data store

- Expected: DynamoDB-backed records that survive refreshes, restarts, and multiple server instances.
- Actual: `src/lib/server-store.ts` stores all records on `globalThis`; a process restart deletes them and visitors share one store.
- Action: replace the store implementation with a DynamoDB adapter while preserving the current route contracts.
- Effort: medium; owner: AWS/backend teammate.

### H2 — No public AWS deployment

- Expected: a judge-accessible AWS URL.
- Actual: the app is verified only at `localhost:3000`; no Amplify or equivalent deployment configuration is present.
- Action: deploy the production build after persistence is connected, then repeat the end-to-end test against the public URL.
- Effort: medium; owner: AWS/deployment teammate.

## Medium findings

- **M1 — No automated browser journey.** Route and rendering tests exist, but no browser test submits the form and operates task controls. Add one Playwright smoke test after the deployed environment is stable.
- **M2 — No CI workflow.** GitHub does not automatically run tests, type-checking, lint, and build on pushes. Add a minimal GitHub Actions workflow after the submission branch is stable.

## Low findings

- **L1 — No due-date extraction.** The older MVP design mentions due dates, while the current product contract intentionally limits tasks to category, owner, and status. Do not add this before Round 1 unless judges explicitly require it.
- **L2 — Deterministic rules cover only the documented English phrases.** This is acceptable for the prepared demo; Bedrock and regional-language support remain stretch work.

## Verified end-to-end behavior

- `GET /api/health` returned 200.
- Empty `GET /api/dashboard` returned real zero counts and no fabricated records.
- The prepared demo sentence created one urgent check-in plus medication and appointment tasks.
- Assign, complete, reopen, and unassign operations returned the correct state.
- Dashboard counts updated to two open tasks, one urgent check-in, and one total check-in.
- Empty check-ins and invalid task states returned 400; an unknown task returned 404.
- A prominent urgent safety banner now directs users to local emergency services or a trusted person and states that SaathCare does not provide medical advice.

## Recommended sequence

1. Connect DynamoDB without changing the existing API response shapes.
2. Deploy to AWS and capture the public URL.
3. Run this same end-to-end workflow against the deployed URL.
4. Add the final README, screenshots, architecture diagram, team roles, and demo script.
5. Record the three-minute submission video.
