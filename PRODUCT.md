# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

SaathCare is for family members coordinating day-to-day care for an older parent or relative, especially when relatives live in different cities. The immediate secondary audience is hackathon judges evaluating whether the working prototype solves a real coordination problem.

## Product Purpose

SaathCare turns a plain-language family check-in into a shared care record. It identifies urgent language, creates actionable care tasks from needs such as medication refills or appointments, and lets family members assign and complete those tasks.

Success means a family can submit a check-in, understand what needs attention, and see who owns each follow-up without searching through a chat history.

## Positioning

SaathCare is not another family chat. Its distinct mechanism converts unstructured updates into an explicit care workflow: check-in, risk signal, task, owner, and completion state.

## Operating Context

- A relative records an older family member's update in plain language.
- The system identifies urgent phrases and supported task categories.
- Generated tasks appear on a shared care board.
- A family member can take ownership and mark work complete.
- The current prototype uses a Next.js Node.js API and in-memory storage; AWS-backed persistence is a planned integration boundary, not a completed claim.

## Capabilities and Constraints

- Submit and list check-ins.
- Detect urgent language using deterministic rules.
- Generate medication, appointment, and household-support tasks.
- Assign, unassign, complete, and reopen tasks.
- Display live dashboard counts derived from actual stored records.
- Use only user-entered data in the main product interface; do not seed or fabricate people, check-ins, activity, latency, metrics, testimonials, or outcomes.
- The public hackathon landing page will be designed later as a separate surface.

## Brand Commitments

- Product name: SaathCare.
- The experience should feel calm, trustworthy, direct, and humane rather than clinical or sentimental.
- Copy must be factual and must not exaggerate the state of AWS integration.

## Evidence on Hand

- Working frontend and Node.js route handlers in this repository.
- Tested check-in-to-task workflow.
- No approved photography, testimonials, customer logos, production usage figures, or real family dataset is available; future work must not fabricate them.

## Product Principles

1. Care work must become visible and ownable.
2. Urgency must be clear without turning the entire interface into an alarm.
3. Empty states must teach the workflow without pretending activity exists.
4. Product truth outranks hackathon theatre.
5. The interface should reduce coordination effort, not add administrative ceremony.

## Accessibility & Inclusion

The web interface must remain keyboard accessible, responsive down to small mobile screens, readable at comfortable text sizes, and not rely on color alone to communicate urgency or task status.
