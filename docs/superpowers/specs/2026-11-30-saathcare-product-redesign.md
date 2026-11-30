# SaathCare Product Interface Redesign

## Intent

Redesign the current mixed dashboard/pitch/developer-demo page into a credible working care-coordination product. The first surface should quickly explain SaathCare and then let a family use it. A separate hackathon landing page is explicitly deferred.

## Goals

- Make the check-in-to-task workflow the unmistakable center of the experience.
- Remove all fake and seeded product data.
- Give first-time users an instructive empty state rather than a staged dashboard.
- Preserve the working Node.js API and task workflow.
- Present technical status honestly and quietly.
- Deliver a polished responsive interface suitable for a hackathon demonstration and continued product development.

## Non-goals

- Building the separate hackathon marketing landing page.
- Adding authentication, multiple households, notifications, or production persistence.
- Claiming that DynamoDB or other AWS services are already integrated.
- Adding invented testimonials, metrics, family profiles, or activity.

## Anti-goals

- No tab that reads like a slide titled “WhatsApp vs SaathCare.”
- No AWS logo wall or speculative architecture presented as shipped functionality.
- No preset demo people, check-ins, tasks, latency, health figures, or reset-to-seeded-state behavior.
- No generic gradient-heavy SaaS dashboard, oversized glass cards, or excessive pill-shaped UI.
- No decorative motion that competes with urgent care information.

## Chosen Approach

The user selected a combination of the product-first and pure-dashboard approaches:

1. A concise product introduction at the top explains the mechanism and offers one primary action: record a check-in.
2. The operational dashboard follows immediately and remains the dominant surface.
3. Educational content is embedded into empty states and workflow labels rather than separated into pitch tabs.
4. Hackathon-specific storytelling moves to a separate future landing-page route.

Alternatives considered:

- Pure dashboard: operationally clean, but too abrupt for judges and first-time families.
- Marketing page with embedded demo: stronger pitch narrative, but duplicates the separately planned landing page and weakens the product surface.

## Information Architecture

### Header

- SaathCare wordmark.
- Plain status indicator derived from the real health endpoint, without fake latency.
- One quiet technical-details action for the API drawer if retained.
- No engine-mode switch, demo reset, or four-step decorative pipeline.

### First Viewport

- Clear category statement: family care coordination from everyday check-ins.
- One compact explanation of the mechanism.
- The check-in composer is the central interactive object, not a generic hero illustration.
- A three-part workflow line: record update, detect needs, assign follow-up.

### Care Workspace

- Real counts calculated from actual records only.
- Check-in history and task board organized for scanning.
- Urgent records receive an explicit icon, label, and restrained high-contrast treatment.
- Task assignment and completion remain available.
- On a fresh store, the workspace shows zero-state guidance and never simulated content.

### Technical Proof

- A compact disclosure near the bottom or in the API drawer explains what runs today: Next.js, Node.js route handlers, deterministic extraction, and in-memory storage.
- Planned AWS persistence is labeled “next integration,” never “powered by” or presented as deployed.
- The existing large AWS architecture section is removed from the primary product flow.

### WhatsApp Distinction

- Remove the dedicated comparison tab.
- Express the distinction once in product language: chat preserves messages; SaathCare turns an update into owned follow-up.

## Visual Direction

- Operate-first interface with a calm editorial edge.
- Warm off-white background, deep forest ink, care-green action color, and a restrained red reserved for genuine urgency.
- Strong typographic hierarchy with fewer containers and clearer whitespace.
- Mostly square or modestly rounded surfaces; avoid a page made entirely of floating cards.
- Use real interface state as the primary visual material. No stock family photography is required for this product surface.
- Motion is limited to the initial composer entrance, direct control feedback, and short state transitions; respect reduced-motion preferences.

## Data and State Changes

- Initial server and local fallback stores must be empty.
- Remove `FAMILY_MEMBERS`, preset check-ins, demo check-in shortcuts, and seeded tasks from the product path.
- Remove fake default latency and any reset action that restores invented data.
- Empty states must not create records until the user submits a check-in.
- Keep user-entered data behavior unchanged for this MVP; in-memory reset on server restart remains documented.

## Responsive and Accessibility Requirements

- Desktop: composer and workspace use a deliberate wide layout without burying primary actions.
- Mobile: one-column flow, 44px minimum interactive targets, composer before summaries, no horizontal overflow.
- Visible focus states, semantic headings, labeled form controls, keyboard-operable drawers and task controls.
- Urgency and status use text/icon cues in addition to color.
- Copy remains readable without relying on hover.

## Acceptance Criteria

- Fresh app state contains no fabricated people, tasks, check-ins, metrics, or latency.
- A user can submit a check-in and see the resulting record and generated tasks.
- “I fell” and other urgent phrases remain visibly urgent.
- A generated task can be assigned and completed.
- WhatsApp comparison and large AWS roadmap tabs are absent from the main product surface.
- Actual and planned technical capabilities are clearly distinguished.
- Desktop and mobile screenshots pass visual, accessibility, overflow, and anti-slop checks.
- Existing backend tests continue to pass, with state tests updated for the empty initial store.

## Deferred Surface

A separate hackathon landing page will later explain the problem, product narrative, differentiation, and AWS roadmap. It will link into this product interface rather than being mixed into it.
