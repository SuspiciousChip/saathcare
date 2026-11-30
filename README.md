# SaathCare

SaathCare is a text-first family care coordination tool for people supporting elderly parents from another city. A short check-in becomes clear, assignable care tasks, while potentially urgent language is surfaced prominently for family attention.

Built for the **Campus to Cloud Hackathon sponsored by AWS** at Techfest, IIT Bombay.

## Round 1 MVP

- Submit a simple daily text check-in.
- Detect medication, appointment, and household needs.
- Highlight predefined urgent phrases without providing medical advice.
- Create, assign, and complete shared family tasks.
- Show open, completed, and urgent activity on a family dashboard.

## Planned stack

- Next.js and TypeScript
- Node.js route handlers
- Amazon DynamoDB
- AWS Amplify Hosting
- Optional Amazon SNS alerts

The first version uses deterministic extraction rules for a dependable demo. Amazon Bedrock and voice transcription are deferred enhancements.

## Safety

SaathCare is a coordination aid, not a medical diagnostic or emergency service. The prototype uses fictional demonstration data only.

## Project documentation

See [the approved MVP design](docs/superpowers/specs/2026-11-30-saathcare-mvp-design.md) for the product flow, API outline, data model, success criteria, and team split.

## License

MIT
