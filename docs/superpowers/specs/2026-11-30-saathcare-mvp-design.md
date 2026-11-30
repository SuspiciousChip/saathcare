# SaathCare Round 1 MVP Design

## Intent

SaathCare helps an adult child living away from an elderly parent coordinate everyday care with other family members. The Round 1 prototype focuses on a fast text check-in that becomes clear, assignable care tasks and an urgent alert when necessary.

The product is a coordination aid. It does not diagnose illness, recommend treatment, or replace emergency services.

## Primary Demo Story

An elderly parent or family member submits this check-in:

> I took my morning medicine. My BP tablets will finish in two days. The doctor asked me to return on Friday. I have had chest pain since this morning.

SaathCare immediately:

1. saves the check-in;
2. creates a medicine-refill task;
3. creates a doctor-visit task;
4. marks the chest-pain statement as urgent;
5. displays the update on the shared family dashboard; and
6. sends or simulates an urgent family alert.

## Users

- **Parent/check-in author:** submits a short daily text update.
- **Family coordinator:** reviews updates, assigns tasks, and tracks completion.
- **Family member:** sees assigned tasks and marks them complete.

Round 1 can use a single demo family without authentication. Authentication is a stretch goal only.

## Goals

- Deploy a stable, public, working prototype on AWS.
- Complete one end-to-end workflow: check-in -> extracted items -> family tasks -> completion.
- Make urgent language visually unmistakable.
- Show measurable value through pending/completed task counts and response time.
- Make the complete value proposition understandable in a three-minute video.

## Non-Goals for Round 1

- Medical diagnosis, triage, or treatment recommendations.
- Voice transcription, video calls, wearables, live location, doctor booking, payments, or a caregiver marketplace.
- Hospital integrations or access to real medical records.
- A production-grade notification or authentication system.
- Supporting every language or arbitrary medical phrasing.

## Product Experience

### Check-in page

- Large text area with friendly example text.
- Name selector for the check-in author.
- Submit button.
- Clear notice: "SaathCare coordinates family support and does not provide medical advice."

### Family dashboard

- Latest check-in at the top.
- Red urgent banner when urgent terms are detected.
- Task cards with title, category, due date, assignee, and status.
- Buttons to assign and complete tasks.
- Summary cards: open tasks, completed tasks, and urgent updates.

### Processing rules

For a dependable same-day demo, the backend first uses deterministic keyword rules:

- terms such as `chest pain`, `difficulty breathing`, `fell`, `unconscious`, or `severe bleeding` create an urgent alert;
- medicine-related phrases create a medication task;
- doctor, appointment, visit, or check-up phrases create an appointment task;
- grocery or household phrases create an errand task.

Amazon Bedrock extraction is a stretch enhancement. The rules remain the fallback so the demo never depends on model availability.

## Technical Design

- **Application:** Next.js with TypeScript.
- **UI:** React, semantic HTML, and CSS.
- **Backend:** Node.js route handlers within the Next.js application.
- **Primary data store:** DynamoDB when credentials and deployment are ready; an in-memory or seeded JSON adapter may be used locally and as a documented fallback.
- **Deployment:** AWS Amplify Hosting. If Amplify blocks progress, deploy the static/client portion to S3 with CloudFront and host API routes with Lambda/API Gateway.
- **Optional alert:** Amazon SNS. A visible in-app alert is the required behavior; SNS delivery is a stretch goal.

### Minimal data model

`CheckIn`

- `id`
- `author`
- `text`
- `createdAt`
- `urgent`

`CareTask`

- `id`
- `checkInId`
- `title`
- `category`
- `assignee`
- `dueText`
- `status`
- `createdAt`

## API

- `POST /api/check-ins` - validate and save a check-in, detect urgency, and create suggested tasks.
- `GET /api/dashboard` - return recent check-ins, tasks, and counts.
- `PATCH /api/tasks/:id` - assign a task or change its status.

## Approaches Considered

1. **Full AWS AI workflow:** Transcribe, Bedrock, DynamoDB, and SNS end to end. Strong technical depth, but too risky for the remaining time.
2. **Frontend simulation:** Fastest, but too weak against the working AWS build criterion.
3. **Hybrid text-first MVP (selected):** A real deployed Node/TypeScript application with deterministic extraction and DynamoDB where feasible. It provides a dependable complete demo while leaving clear AWS enhancements.

## Team Split

- **Person 1 - frontend:** check-in form, dashboard, task interactions, responsive styling.
- **Person 2 - backend:** API routes, extraction rules, validation, and data adapter.
- **Person 3 - AWS and submission:** Amplify/DynamoDB deployment, testing, README/build summary, screenshots, and video assembly.

Integration should happen early against agreed API response examples rather than after both sides are independently finished.

## Success Criteria

- A judge can open the public AWS URL without signing in.
- Submitting the prepared demo check-in produces at least two useful tasks.
- Urgent text produces a prominent warning without offering medical advice.
- A family member can assign and complete a task.
- Refreshing the deployed page preserves data when DynamoDB is enabled.
- The repository explains the AWS services actually used, without claiming unfinished integrations.

## Safety and Privacy

- Use fictional demonstration data only.
- Do not ask for Aadhaar numbers, medical documents, or exact addresses.
- Show an emergency disclaimer with urgent flags: contact local emergency services or a trusted person immediately.
- Escape user content and validate request payloads.

## Deferred Work

- Hindi and regional-language voice check-ins.
- Bedrock-based structured extraction.
- Cognito family accounts and invitations.
- SNS/WhatsApp notifications.
- Recurring medicine schedules and adherence summaries.
- Integrations with clinics, pharmacies, and home-care providers.

