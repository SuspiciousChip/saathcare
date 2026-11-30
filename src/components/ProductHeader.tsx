"use client";

import { HeartHandshake, Server } from "lucide-react";

interface ProductHeaderProps {
  healthOk: boolean | null;
  onOpenTechnicalDetails: () => void;
}

export function ProductHeader({
  healthOk,
  onOpenTechnicalDetails,
}: ProductHeaderProps) {
  return (
    <header className="product-header">
      <a className="skip-link" href="#workspace">Skip to care workspace</a>
      <div className="site-wrap header-inner">
        <a href="#top" className="brand" aria-label="SaathCare home">
          <span className="brand-mark" aria-hidden="true">
            <HeartHandshake size={20} />
          </span>
          <span>SaathCare</span>
        </a>
        <nav aria-label="Primary navigation" className="header-nav">
          <a href="#workspace">Workspace</a>
          <a href="#how-it-works">How it works</a>
          <button
            type="button"
            className="service-status"
            onClick={onOpenTechnicalDetails}
            aria-label={`Open technical details. Service ${healthOk === null ? "status loading" : healthOk ? "available" : "unavailable"}.`}
          >
            <span className={healthOk ? "status-dot is-online" : healthOk === false ? "status-dot" : "status-dot is-loading"} />
            <Server size={16} />
            <span className="status-copy">{healthOk === null ? "Checking service" : healthOk ? "Service online" : "Service unavailable"}</span>
            <span className="status-short" aria-hidden="true">{healthOk === null ? "Checking" : healthOk ? "Online" : "Offline"}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
