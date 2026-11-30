# SaathCare

SaathCare turns everyday family health updates into visible, assignable follow-up work.

A relative records a plain-language check-in. SaathCare identifies urgent wording, creates supported care tasks, and gives the family one place to assign owners and track completion. It is a coordination tool, not a medical diagnosis or emergency-response service.

## The problem

Family care often happens inside busy chat threads. The update is visible, but responsibility is not: medicine refills, appointments, and household needs can be acknowledged without anyone owning the follow-up.

SaathCare converts the message into a simple workflow:

1. Record a family check-in.
2. Detect urgent language and supported care needs.
3. Create and assign follow-up tasks.
4. Complete the work in a shared care workspace.

## What works now

- Submit and review family check-ins.
- Detect urgent phrases with deterministic, demo-safe rules.
- Generate medication, appointment, and household-support tasks.
- Assign, unassign, complete, and reopen tasks.
- Show live open, completed, urgent, and check-in counts.
- Display a prominent safety notice when urgent language is detected.
- Validate malformed, empty, and oversized API inputs.
- Use only submitted data—there are no seeded people, fake metrics, or simulated activity.
- Work responsively on desktop and small mobile screens.

## Demo flow

Start the application and submit this fictional check-in:

> My BP tablets will finish in two days. The doctor asked me to return for a check-up on Friday. I have had chest pain since this morning.

Expected result:

- The update is marked urgent because it contains “chest pain.”
- A medication-refill task is created.
- A doctor-visit task is created.
- Both tasks appear in the care workspace.
- A family member can take ownership and mark either task complete.

## Technology

- Next.js 16 and React 19
- TypeScript
- Node.js route handlers
- Semantic HTML and custom responsive CSS
- Vitest
- Lucide icons

The application uses its in-memory adapter by default for zero-configuration local development. Set `SAATHCARE_TABLE_NAME` to activate the included DynamoDB adapter. Public AWS deployment remains a separate step; this README does not claim a live URL until one is verified.

## Architecture

```text
Browser
  │
  ├── Check-in form
  ├── Care workspace
  └── Task controls
        │
        ▼
Next.js Node.js API
  ├── POST /api/check-ins
  ├── GET  /api/dashboard
  ├── PATCH /api/tasks/:id
  └── GET  /api/health
        │
        ├── Deterministic care extraction
        └── In-memory adapter → DynamoDB integration boundary
```

The browser never fabricates fallback records. If the API cannot load, the interface reports the error instead of presenting demo data as real activity.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
git clone https://github.com/SuspiciousChip/saathcare.git
cd saathcare
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The local store is shared by visitors to the same running server and resets whenever the server restarts. Do not enter real medical or personally identifying information into the prototype.

### Run against DynamoDB

Create a DynamoDB table with a String partition key named `workspace_id` and a String sort key named `record_key`, then provide AWS credentials through the normal SDK credential chain:

```bash
cp .env.example .env.local
AWS_PROFILE=your-profile npm run dev
```

The included example expects table `SaathCare` in `ap-south-1`. Keep `.env.local` and all credentials out of Git. Infrastructure, access-pattern rationale, and the cost model are documented under `infra/` and `docs/aws/`.

## Verify the project

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

The current suite covers extraction rules, API validation and state transitions, API-client behavior, empty states, and urgent safety guidance.

## API summary

### `POST /api/check-ins`

```json
{
  "parentName": "Demo Parent",
  "city": "Pune",
  "message": "My tablets will finish soon and I need a doctor check-up."
}
```

Validates and saves the check-in, detects supported care needs, and returns the check-in plus generated tasks.

### `GET /api/dashboard`

Returns all current check-ins, care tasks, and derived dashboard counts.

### `PATCH /api/tasks/:id`

```json
{
  "assignee": "Aryan",
  "status": "completed"
}
```

Updates task ownership or status. Supported statuses are `open` and `completed`.

### `GET /api/health`

Returns the API health state and current server timestamp.

## Team split

The three-person team can work against the stable API contract in parallel:

- Frontend and product experience: check-in form, care workspace, responsive UI, accessibility.
- Backend: validation, extraction rules, route handlers, and automated tests.
- AWS and submission: DynamoDB adapter, deployment, public verification, screenshots, and video assembly.

## Round 1 scope

SaathCare intentionally does not diagnose illness, recommend treatment, book doctors, process payments, or connect to real medical records. Authentication, notifications, voice input, regional languages, and Bedrock-assisted extraction are later enhancements—not unfinished requirements for the dependable text-first MVP.

## Safety

Use fictional data for demonstrations. If someone may be in danger, contact local emergency services or a trusted person immediately. SaathCare supports family coordination and does not replace professional medical care.
