"use client";

import {
  Activity,
  CheckCircle2,
  HeartHandshake,
  RotateCcw,
  Server,
  Sparkles,
} from "lucide-react";

interface HeaderBarProps {
  activeStep: 1 | 2 | 3 | 4;
  healthOk: boolean;
  engineMode: "local" | "remote";
  hasRemoteUrl: boolean;
  onToggleMode: () => void;
  onOpenApiDrawer: () => void;
  onResetDemo: () => void;
}

const PIPELINE_STEPS = [
  { num: 1, label: "Submit update" },
  { num: 2, label: "Detect needs" },
  { num: 3, label: "Create tasks" },
  { num: 4, label: "Assign & close" },
] as const;

export function HeaderBar({
  activeStep,
  healthOk,
  engineMode,
  hasRemoteUrl,
  onToggleMode,
  onOpenApiDrawer,
  onResetDemo,
}: HeaderBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-teal-900/15 bg-[#0F3D3E] text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-500/20 ring-1 ring-teal-300/30">
            <HeartHandshake className="h-5 w-5 text-teal-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-white">
                SaathCare
              </h1>
              <span className="hidden rounded-full bg-teal-400/15 px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-wider text-teal-200 ring-1 ring-teal-300/25 sm:inline-block">
                AWS Campus to Cloud
              </span>
            </div>
            <p className="text-xs text-teal-100/80">
              Care stays connected, even when families live apart.
            </p>
          </div>
        </div>

        {/* 4-Step Pipeline Pill */}
        <nav
          aria-label="Care coordination pipeline"
          className="hidden items-center gap-1 rounded-full bg-black/20 p-1 ring-1 ring-white/10 xl:flex"
        >
          {PIPELINE_STEPS.map((step, idx) => {
            const isActive = activeStep === step.num;
            const isDone = activeStep > step.num;
            return (
              <div key={step.num} className="flex items-center">
                <div
                  className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-all ${
                    isActive
                      ? "bg-teal-400 text-teal-950 shadow-sm"
                      : isDone
                      ? "text-teal-200"
                      : "text-teal-100/60"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                  ) : (
                    <span
                      className={`flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                        isActive
                          ? "bg-teal-950 text-teal-200"
                          : "bg-white/10 text-teal-100"
                      }`}
                    >
                      {step.num}
                    </span>
                  )}
                  <span>{step.label}</span>
                </div>
                {idx < PIPELINE_STEPS.length - 1 && (
                  <span className="mx-0.5 text-teal-400/40">→</span>
                )}
              </div>
            );
          })}
        </nav>

        {/* Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenApiDrawer}
            className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-teal-50 ring-1 ring-white/15 transition hover:bg-white/15"
            title="Inspect Backend API Contract & Live Logs"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                healthOk ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-rose-400"
              }`}
            />
            <Server className="h-3.5 w-3.5 text-teal-200" />
            <span className="hidden sm:inline">
              {engineMode === "remote" ? "Express API" : "Deterministic Engine"}
            </span>
          </button>

          {hasRemoteUrl && (
            <button
              type="button"
              onClick={onToggleMode}
              className="flex items-center gap-1.5 rounded-lg bg-teal-500/20 px-2.5 py-1.5 text-xs font-medium text-teal-100 ring-1 ring-teal-300/30 transition hover:bg-teal-500/30"
              title="Switch between Local Engine and Remote API"
            >
              <Activity className="h-3.5 w-3.5" />
              <span className="hidden md:inline">
                {engineMode === "local" ? "Use Remote" : "Use Local"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={onResetDemo}
            className="flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-medium text-teal-100 ring-1 ring-white/15 transition hover:bg-white/20"
            title="Reset dashboard to initial demo state"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* Subtle Safety Boundary Strip */}
      <div className="border-t border-white/10 bg-[#09292A] px-4 py-1.5 text-center text-[11px] text-teal-100/80">
        <span className="inline-flex items-center gap-1.5">
          <Sparkles className="h-3 w-3 text-amber-300" />
          <strong>Family Care Coordination</strong> — not a medical diagnostic or
          emergency service. In an emergency, call local emergency services
          immediately.
        </span>
      </div>
    </header>
  );
}
