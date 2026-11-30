# SaathCare DynamoDB design

## Scope and operational configuration

The Round 1 prototype has one shared demo workspace and no authentication. Check-ins and tasks are read together, restored together, and have the same operational requirements, so they share one table.

- Region: `ap-south-1`
- Capacity: on-demand
- Recovery: point-in-time recovery enabled
- Encryption: AWS-owned key
- TTL: disabled; records persist until explicitly removed
- Streams: disabled; there is no downstream consumer yet
- Global Tables: disabled
- IAM boundary: the server runtime, never the browser, receives table permissions

## Access patterns

Traffic figures are explicit hackathon assumptions, not measured production load.

| Rank | Request | Peak / average RPS | Result | Consistency | Authorization scope |
| ---: | --- | ---: | --- | --- | --- |
| 1 | Load recent check-ins for the workspace | 5 / 0.02 | Up to 50 × 1.4 KB | Eventual | Fixed server-side workspace ID |
| 2 | Load recent tasks for the workspace | 5 / 0.02 | Up to 150 × 1.1 KB | Eventual | Fixed server-side workspace ID |
| 3 | Create one check-in plus up to three tasks | 2 / 0.005 | 1–4 writes | Transactional | Fixed server-side workspace ID |
| 4 | Assign or change one task status | 3 / 0.01 | One updated task | Strong write result | Fixed server-side workspace ID |

## Schema

Table keys are deliberately self-describing:

- Partition key: `workspace_id`
- Sort key: `record_key`
- Check-in key: `CHECKIN#<createdAt>#<checkInId>`
- Task key: `TASK#<taskId>`
- GSIs: none

The check-in timestamp in its key supports newest-first bounded queries. A task remains directly addressable by ID for assignment and status changes. The dashboard issues two bounded queries by record prefix rather than scanning the table.

## Attribute sizing

These are estimates based on the current validated input limits and typical demo values. Free-text messages can be as large as 2,000 characters, so the actual check-in size varies.

### Check-in

| Attribute group | Type | Estimated bytes | Source |
| --- | --- | ---: | --- |
| Workspace key, record key, type, IDs | strings | 220 | guess from UUID + ISO timestamp |
| Parent name and city | strings | 200 | guess; API caps each at 80 characters |
| Message | string | 500 | guess; API cap is 2,000 characters |
| Urgency and category lists | bool/lists | 401 | guess |
| Created timestamp and attribute overhead | mixed | 79 | guess |
| **Typical total** |  | **1,400** | rounded estimate |

### Task

| Attribute group | Type | Estimated bytes | Source |
| --- | --- | ---: | --- |
| Workspace key, record key, type, IDs | strings | 220 | guess from UUID values |
| Parent, category, title, description, rule | strings | 680 | guess from current generated copy |
| Status, assignee, urgency, timestamps | mixed | 200 | guess |
| **Typical total** |  | **1,100** | rounded estimate |

## Operation plan and guards

- Dashboard: two `Query` calls on `workspace_id`, each with `begins_with(record_key, ...)` and a hard `Limit`; no `Scan`.
- Create: one `TransactWriteItems` call so a check-in and its generated tasks are committed together. Every put uses `attribute_not_exists` to prevent accidental overwrite.
- Task update: one `UpdateItem` with `attribute_exists` to prevent phantom task creation and `ReturnValues: ALL_NEW` to avoid a follow-up read.
- Idempotency: UUID keys make accidental collisions negligible, but the public API does not yet accept a client idempotency key. Add that with authenticated family workspaces rather than inventing identity in the Round 1 demo.

## Fan-out

None. Streams remain disabled because there is no notification, search, analytics, or audit consumer. SNS notifications are deferred work.

## Known limits

- The fixed `demo` partition is suitable only for the single shared hackathon workspace. Authentication must introduce a server-verified family/workspace ID as the partition key value.
- Queries are intentionally bounded to 50 check-ins and 150 tasks. Pagination can be added when the product exposes older history.
- With TTL disabled, storage grows until records are removed. The cost model uses a 365-day snapshot only to estimate near-term hackathon usage; it is not an automatic retention policy.
