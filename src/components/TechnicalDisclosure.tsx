import { ArrowRight, Check, Database, Server } from "lucide-react";

export function TechnicalDisclosure() {
  return (
    <section className="technical-disclosure" aria-labelledby="technical-title">
      <div>
        <h2 id="technical-title">What runs today</h2>
        <p>Chat keeps the message. SaathCare keeps the follow-up.</p>
        <a className="technical-action" href="#check-in-form">Record a check-in</a>
      </div>
      <div className="technical-flow" aria-label="Current and planned architecture">
        <div>
          <Server aria-hidden="true" />
          <span><strong>Working now</strong> Next.js, Node.js routes, deterministic extraction, in-memory records</span>
          <Check aria-hidden="true" />
        </div>
        <ArrowRight className="technical-arrow" aria-hidden="true" />
        <div>
          <Database aria-hidden="true" />
          <span><strong>Next integration</strong> AWS-backed persistence and household access</span>
        </div>
      </div>
    </section>
  );
}
