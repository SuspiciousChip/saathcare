# SaathCare Node Backend

The backend runs as Next.js Node.js route handlers and is available from the same deployment as the frontend. No separate API server is required.

## Commands

```bash
npm install
npm run dev
npm test
npm run typecheck
npm run lint
npm run build
```

The local API base URL is `http://localhost:3000`. The browser client uses relative `/api` URLs by default. Set `NEXT_PUBLIC_API_URL` only when the frontend and backend are deployed to different origins. A separate origin must add CORS and `OPTIONS` handling; the included route handlers are configured for the recommended same-origin deployment.

## Endpoints

### `GET /api/health`

Returns backend availability and a timestamp.

### `GET /api/dashboard`

Returns newest-first check-ins, care tasks, and open/completed/urgent counts. This route is request-time rendered so mutations remain visible.

### `POST /api/check-ins`

Request:

```json
{
  "parentName": "Kamla Devi",
  "city": "Jaipur",
  "message": "My BP tablets will finish soon. The doctor asked me to return on Friday. I have chest pain."
}
```

The backend validates the payload, analyzes the message, saves the check-in, and returns the generated care tasks.

### `PATCH /api/tasks/:id`

Request:

```json
{
  "assignee": "Aarav",
  "status": "completed"
}
```

At least one field is required. Status must be `open` or `completed`; an assignee may be a non-blank name or `null`.

## Storage handoff

`src/lib/server-store.ts` currently provides an in-memory adapter for the hackathon demo. It is the replacement boundary for the AWS teammate: move the same operations to DynamoDB while preserving the route response shapes and the types in `src/lib/types.ts`.

In-memory data survives requests in one warm Node process but resets when a server instance restarts. Do not describe it as persistent storage in the submission until the DynamoDB adapter is connected.

## Safety boundary

Urgent phrase detection creates a family-facing warning only. The API does not diagnose a condition, recommend treatment, or replace emergency services.
