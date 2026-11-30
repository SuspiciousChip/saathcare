"use client";

import { useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowRight, CalendarClock, Home, Pill } from "lucide-react";
import { analyzeCheckInText } from "@/lib/care-engine";
import { TaskCategory } from "@/lib/types";

interface CheckInComposerProps {
  onSubmit: (input: { parentName: string; city: string; message: string }) => Promise<void>;
  isSubmitting: boolean;
}

const CATEGORY_META: Record<TaskCategory, { label: string; icon: typeof Pill }> = {
  medication: { label: "Medication", icon: Pill },
  appointment: { label: "Appointment", icon: CalendarClock },
  household: { label: "Household", icon: Home },
};

export function CheckInComposer({ onSubmit, isSubmitting }: CheckInComposerProps) {
  const [parentName, setParentName] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const revisionRef = useRef(0);
  const preview = useMemo(() => analyzeCheckInText(message), [message]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!parentName.trim()) return setError("Enter the family member’s name.");
    if (!message.trim()) return setError("Write the update you received.");
    if (message.trim().length > 2000) return setError("Keep the update within 2,000 characters.");
    const revision = revisionRef.current;
    setError(null);
    try {
      await onSubmit({ parentName, city, message });
      if (revisionRef.current === revision) {
        revisionRef.current += 1;
        setMessage("");
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "The check-in could not be saved. Try again.");
    }
  };

  return (
    <section className="composer" id="check-in-form" aria-labelledby="composer-title" data-visual="live-check-in-interface">
      <div className="composer-heading">
        <div>
          <h2 id="composer-title">Record a check-in</h2>
          <p>Use the words your family member used. SaathCare will surface the follow-up.</p>
        </div>
        <span className="privacy-note">This prototype shares entries across visitors until the server restarts.</span>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="field-row">
          <label>
            <span>Family member</span>
            <input
              value={parentName}
              maxLength={80}
              autoComplete="name"
              onChange={(event) => { setParentName(event.target.value); setError(null); }}
              placeholder="Name"
            />
          </label>
          <label>
            <span>City or location</span>
            <input
              value={city}
              maxLength={80}
              onChange={(event) => { setCity(event.target.value); setError(null); }}
              placeholder="Optional"
            />
          </label>
        </div>

        <label>
          <span>Check-in update</span>
          <textarea
            value={message}
            maxLength={2000}
            rows={5}
            onChange={(event) => {
              revisionRef.current += 1;
              setMessage(event.target.value);
              setError(null);
            }}
            placeholder="Write the update exactly as you received it"
          />
        </label>

        {message.trim() && (
          <div className="signal-preview" aria-live="polite">
            <span>Detected from this draft</span>
            <div>
              {preview.urgent && (
                <span className="signal is-urgent"><AlertTriangle /> Urgent: {preview.urgentMatches.join(", ")}</span>
              )}
              {preview.categories.map((category) => {
                const meta = CATEGORY_META[category.category];
                const Icon = meta.icon;
                return <span className="signal" key={category.category}><Icon /> {meta.label} task</span>;
              })}
              {!preview.urgent && preview.categories.length === 0 && <span className="signal">No urgent or task phrases detected</span>}
            </div>
          </div>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="composer-action">
          <span>{message.length.toLocaleString("en-IN")} / 2,000</span>
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving check-in" : "Save check-in"}
            {!isSubmitting && <ArrowRight aria-hidden="true" />}
          </button>
        </div>
      </form>
    </section>
  );
}
