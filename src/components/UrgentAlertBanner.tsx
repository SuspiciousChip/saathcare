"use client";

import { AlertTriangle, ArrowDownRight, PhoneCall, ShieldAlert } from "lucide-react";
import { CheckIn } from "@/lib/types";

interface UrgentAlertBannerProps {
  urgentCheckIns: CheckIn[];
  onInspectCheckIn: (checkInId: string) => void;
}

export function UrgentAlertBanner({
  urgentCheckIns,
  onInspectCheckIn,
}: UrgentAlertBannerProps) {
  if (urgentCheckIns.length === 0) return null;

  const latest = urgentCheckIns[0];

  return (
    <div
      role="alert"
      className="urgent-pulse animate-slide-up mb-6 overflow-hidden rounded-2xl border-2 border-rose-500 bg-gradient-to-r from-rose-600 via-rose-600 to-red-700 text-white shadow-lg"
    >
      <div className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/20 ring-1 ring-white/30">
            <ShieldAlert className="h-6 w-6 text-white" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
                <AlertTriangle className="h-3 w-3" />
                Urgent Family Alert
              </span>
              <span className="text-xs font-medium text-rose-100">
                {urgentCheckIns.length} urgent{" "}
                {urgentCheckIns.length === 1 ? "update" : "updates"} flagged
              </span>
            </div>
            <h2 className="mt-1 font-[family-name:var(--font-display)] text-base font-bold sm:text-lg">
              {latest.parentName} ({latest.city || "Home"}) reported:{" "}
              <span className="underline decoration-rose-200 decoration-2 underline-offset-4">
                {latest.urgentMatches.join(", ")}
              </span>
            </h2>
            <p className="mt-0.5 line-clamp-1 text-xs text-rose-100/90">
              “{latest.message}”
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onInspectCheckIn(latest.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/25"
          >
            <span>View Check-in</span>
            <ArrowDownRight className="h-3.5 w-3.5" />
          </button>
          <a
            href="tel:112"
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-rose-700 shadow-sm transition hover:bg-rose-50"
          >
            <PhoneCall className="h-3.5 w-3.5" />
            <span>Coordinate / Call</span>
          </a>
        </div>
      </div>
    </div>
  );
}
