"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, Server, Terminal, X } from "lucide-react";
import { ApiLogEntry } from "@/lib/api";

interface ApiContractDrawerProps {
  open: boolean;
  onClose: () => void;
  engineMode: "local" | "remote";
  healthOk: boolean;
  latencyMs: number;
  logs: ApiLogEntry[];
}

const CONTRACT_ENDPOINTS = [
  {
    method: "POST",
    route: "/api/check-ins",
    purpose: "Save a check-in, detect care needs, and return generated tasks.",
    badge: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  {
    method: "GET",
    route: "/api/dashboard",
    purpose: "Return recent check-ins, tasks, and open/completed/urgent counts.",
    badge: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  {
    method: "PATCH",
    route: "/api/tasks/:id",
    purpose: "Assign a task or change its status to open/completed.",
    badge: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  {
    method: "GET",
    route: "/api/health",
    purpose: "Confirm that the backend is running.",
    badge: "bg-teal-500/15 text-teal-300 border-teal-500/30",
  },
];

export function ApiContractDrawer({
  open,
  onClose,
  engineMode,
  healthOk,
  latencyMs,
  logs,
}: ApiContractDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const panel = drawerRef.current;
    panel?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && panel) {
        const focusable = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )
        ).filter((el) => !el.hasAttribute("disabled"));
        if (focusable.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="api-drawer-title"
        tabIndex={-1}
        className="flex h-full w-full max-w-lg flex-col bg-slate-900 text-slate-100 shadow-2xl outline-none"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Server className="h-5 w-5 text-teal-400" />
            <div>
              <h2
                id="api-drawer-title"
                className="font-[family-name:var(--font-display)] text-base font-bold text-white"
              >
                Backend API Contract & Live Telemetry
              </h2>
              <p className="text-xs text-slate-400">
                Mode:{" "}
                <span className="font-mono text-teal-300">
                  {engineMode === "local"
                    ? "Deterministic In-Browser Engine"
                    : "External Node/Express API"}
                </span>{" "}
                · {healthOk ? "Healthy" : "Unreachable"} ({latencyMs}ms)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          {/* Endpoints */}
          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
              Three-Teammate Handoff Contract
            </h3>
            <div className="space-y-2.5">
              {CONTRACT_ENDPOINTS.map((ep) => (
                <div
                  key={ep.route}
                  className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`rounded border px-2 py-0.5 font-mono text-[11px] font-bold ${ep.badge}`}
                    >
                      {ep.method}
                    </span>
                    <code className="font-mono text-xs font-semibold text-white">
                      {ep.route}
                    </code>
                    <CheckCircle2 className="ml-auto h-3.5 w-3.5 text-emerald-400" />
                  </div>
                  <p className="mt-1.5 text-xs text-slate-400">{ep.purpose}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Live Logs */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                <Terminal className="h-3.5 w-3.5 text-teal-400" />
                Live Request Log ({logs.length})
              </h3>
              <span className="font-mono text-[10px] text-slate-500">
                Most recent first
              </span>
            </div>

            <div className="space-y-2">
              {logs.length === 0 ? (
                <p className="rounded-xl border border-slate-800 bg-slate-950/40 p-4 text-center text-xs text-slate-500">
                  No requests recorded yet.
                </p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-teal-300">
                          {log.method}
                        </span>
                        <span className="text-slate-200">{log.path}</span>
                      </div>
                      <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] text-emerald-300">
                        {log.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {log.responseSummary}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
