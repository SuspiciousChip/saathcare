"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Cloud,
  LayoutDashboard,
  MapPin,
  MessageSquareText,
  ShieldCheck,
} from "lucide-react";
import { ApiContractDrawer } from "@/components/ApiContractDrawer";
import { ArchitectureRoadmapSection } from "@/components/ArchitectureRoadmapSection";
import { CheckInComposer } from "@/components/CheckInComposer";
import { FamilyDashboard } from "@/components/FamilyDashboard";
import { HeaderBar } from "@/components/HeaderBar";
import { UrgentAlertBanner } from "@/components/UrgentAlertBanner";
import { WhatsAppComparisonSection } from "@/components/WhatsAppComparisonSection";
import {
  ApiLogEntry,
  checkBackendHealth,
  fetchDashboard,
  resetLocalDemoState,
  submitCheckIn,
  updateTask,
} from "@/lib/api";
import { DEMO_CHECK_IN, FAMILY_MEMBERS } from "@/lib/care-engine";
import { DashboardResponse, TaskStatus } from "@/lib/types";

const HAS_REMOTE_URL = Boolean(process.env.NEXT_PUBLIC_API_URL);

export default function Home() {
  const [engineMode, setEngineMode] = useState<"local" | "remote">("local");
  const [healthOk, setHealthOk] = useState(true);
  const [latencyMs, setLatencyMs] = useState(4);
  const [dashboard, setDashboard] = useState<DashboardResponse>({
    checkIns: [],
    tasks: [],
    counts: { open: 0, completed: 0, urgent: 0, totalCheckIns: 0 },
  });
  const [logs, setLogs] = useState<ApiLogEntry[]>([]);
  const [activeStep, setActiveStep] = useState<1 | 2 | 3 | 4>(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [highlightedCheckInId, setHighlightedCheckInId] = useState<
    string | null
  >(null);
  const [apiDrawerOpen, setApiDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "whatsapp" | "architecture"
  >("dashboard");
  const requestGenRef = useRef(0);
  const activeSubmissionIdRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const loadAll = useCallback(
    async (mode: "local" | "remote", gen: number) => {
      const useRemote = mode === "remote";
      const health = await checkBackendHealth(useRemote);
      if (requestGenRef.current !== gen) return;
      setHealthOk(health.ok);
      setLatencyMs(health.latencyMs);

      try {
        const { data, log } = await fetchDashboard(useRemote);
        if (requestGenRef.current !== gen) return;
        setDashboard(data);
        setLogs((prev) => [log, ...prev].slice(0, 20));
      } catch {
        if (requestGenRef.current !== gen) return;
        // Remote failed: switch to local mode so mutations target the local store
        if (useRemote) {
          setEngineMode("local");
          showToast("Remote API unreachable — switched to local mode.");
        }
        const { data, log } = await fetchDashboard(false);
        if (requestGenRef.current !== gen) return;
        setDashboard(data);
        setLogs((prev) => [log, ...prev].slice(0, 20));
      }
    },
    [showToast]
  );

  useEffect(() => {
    const gen = ++requestGenRef.current;
    loadAll(engineMode, gen);
    return () => {
      requestGenRef.current += 1;
      activeSubmissionIdRef.current += 1;
      setIsSubmitting(false);
    };
  }, [engineMode, loadAll]);

  const handleSubmitCheckIn = async (input: {
    parentName: string;
    city: string;
    message: string;
  }) => {
    const gen = requestGenRef.current;
    const submissionId = ++activeSubmissionIdRef.current;
    setIsSubmitting(true);
    setActiveStep(2);
    try {
      const res = await submitCheckIn(input, engineMode === "remote");
      if (requestGenRef.current !== gen) return;
      setActiveStep(3);
      if (res.dashboard) {
        setDashboard(res.dashboard);
      }
      setLogs((prev) => [res.log, ...prev].slice(0, 20));
      setHighlightedCheckInId(res.checkIn.id);

      const taskCount = res.createdTasks.length;
      if (res.refreshError) {
        showToast(
          `Check-in saved, but dashboard refresh failed: ${res.refreshError}`
        );
      } else if (res.checkIn.urgent) {
        showToast(
          `Urgent alert flagged + ${taskCount} task(s) created for ${res.checkIn.parentName}!`
        );
      } else if (taskCount > 0) {
        showToast(
          `Check-in saved · ${taskCount} care task(s) added to family board.`
        );
      } else {
        showToast(`Routine check-in saved for ${res.checkIn.parentName}.`);
      }

      setTimeout(() => {
        if (requestGenRef.current === gen) {
          setActiveStep(4);
        }
      }, 600);
    } finally {
      if (activeSubmissionIdRef.current === submissionId) {
        setIsSubmitting(false);
      }
    }
  };

  const handleAssignTask = async (taskId: string, assignee: string | null) => {
    const gen = requestGenRef.current;
    const res = await updateTask(
      taskId,
      { assignee },
      engineMode === "remote"
    );
    if (requestGenRef.current !== gen) return;
    if (res.dashboard) {
      setDashboard(res.dashboard);
    }
    setLogs((prev) => [res.log, ...prev].slice(0, 20));
    setActiveStep(4);
    showToast(
      res.refreshError
        ? `Task ${taskId} updated, but refresh failed: ${res.refreshError}`
        : assignee
        ? `Task ${taskId} assigned to ${assignee}.`
        : `Task ${taskId} unassigned.`
    );
  };

  const handleToggleTaskStatus = async (
    taskId: string,
    nextStatus: TaskStatus
  ) => {
    const gen = requestGenRef.current;
    const res = await updateTask(
      taskId,
      { status: nextStatus },
      engineMode === "remote"
    );
    if (requestGenRef.current !== gen) return;
    if (res.dashboard) {
      setDashboard(res.dashboard);
    }
    setLogs((prev) => [res.log, ...prev].slice(0, 20));
    setActiveStep(4);
    showToast(
      res.refreshError
        ? `Task ${taskId} updated, but refresh failed: ${res.refreshError}`
        : nextStatus === "completed"
        ? `Task ${taskId} marked handled!`
        : `Task ${taskId} reopened.`
    );
  };

  const handleResetDemo = () => {
    requestGenRef.current += 1;
    activeSubmissionIdRef.current += 1;
    setIsSubmitting(false);
    setEngineMode("local");
    const data = resetLocalDemoState();
    setDashboard(data);
    setActiveStep(1);
    setHighlightedCheckInId(null);
    showToast("Demo reset to initial local family state.");
  };

  const urgentCheckIns = dashboard.checkIns.filter((c) => c.urgent);

  return (
    <div className="flex min-h-screen flex-col">
      <div
        className="flex flex-1 flex-col"
        inert={apiDrawerOpen || undefined}
      >
        <HeaderBar
        activeStep={activeStep}
        healthOk={healthOk}
        engineMode={engineMode}
        hasRemoteUrl={HAS_REMOTE_URL}
        onToggleMode={() =>
          setEngineMode((m) => (m === "local" ? "remote" : "local"))
        }
        onOpenApiDrawer={() => setApiDrawerOpen(true)}
        onResetDemo={handleResetDemo}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {/* View Switcher */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
          <div
            role="tablist"
            aria-label="SaathCare website sections"
            className="inline-flex flex-wrap items-center gap-1.5 rounded-xl bg-slate-200/60 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "dashboard"}
              onClick={() => setActiveTab("dashboard")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === "dashboard"
                  ? "bg-white text-teal-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Live Care Dashboard</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "whatsapp"}
              onClick={() => setActiveTab("whatsapp")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === "whatsapp"
                  ? "bg-white text-teal-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <MessageSquareText className="h-3.5 w-3.5" />
              <span>Why SaathCare (vs WhatsApp)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "architecture"}
              onClick={() => setActiveTab("architecture")}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                activeTab === "architecture"
                  ? "bg-white text-teal-950 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Cloud className="h-3.5 w-3.5" />
              <span>AWS Architecture &amp; Roadmap</span>
            </button>
          </div>

          <p className="text-xs text-slate-500">
            Round 1 Prototype · Text-first Family Care Coordination
          </p>
        </div>

        {activeTab === "whatsapp" ? (
          <WhatsAppComparisonSection
            onLaunchDemoExample={async () => {
              setActiveTab("dashboard");
              await handleSubmitCheckIn(DEMO_CHECK_IN);
            }}
          />
        ) : activeTab === "architecture" ? (
          <ArchitectureRoadmapSection />
        ) : (
          <>
            <UrgentAlertBanner
              urgentCheckIns={urgentCheckIns}
              onInspectCheckIn={(id) => {
                setHighlightedCheckInId(id);
                document
                  .getElementById(`checkin-${id}`)
                  ?.scrollIntoView({ behavior: "smooth", block: "center" });
              }}
            />

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
              {/* Left Column: Parent Check-in Studio + Connected Family Circle */}
              <div className="flex flex-col gap-5 lg:col-span-5 lg:sticky lg:top-28">
                <CheckInComposer
                  onSubmit={handleSubmitCheckIn}
                  isSubmitting={isSubmitting}
                />

                {/* Connected Family Circle */}
                <section className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
                  <div className="flex items-center justify-between">
                    <h3 className="font-[family-name:var(--font-display)] text-sm font-bold text-slate-900">
                      Connected Family Circle
                    </h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                      <ShieldCheck className="h-3 w-3" />
                      4 Cities Synced
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {FAMILY_MEMBERS.map((member) => (
                      <div
                        key={member.name}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${member.color}`}
                        >
                          {member.initials}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-slate-900">
                            {member.name}
                          </p>
                          <p className="flex items-center gap-1 truncate text-[11px] text-slate-500">
                            <MapPin className="h-2.5 w-2.5 shrink-0" />
                            {member.city}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column: Shared Family Command Center */}
              <div className="lg:col-span-7">
                <FamilyDashboard
                  checkIns={dashboard.checkIns}
                  tasks={dashboard.tasks}
                  counts={dashboard.counts}
                  highlightedCheckInId={highlightedCheckInId}
                  onHighlightCheckIn={setHighlightedCheckInId}
                  onAssignTask={handleAssignTask}
                  onToggleTaskStatus={handleToggleTaskStatus}
                />
              </div>
            </div>
          </>
        )}
      </main>

      <footer className="border-t border-slate-200/80 bg-white/70 py-4 text-center text-xs text-slate-500">
        SaathCare · Campus to Cloud Hackathon (AWS & Techfest, IIT Bombay) ·
        Fictional prototype data only — no Aadhaar, exact addresses, or medical
        records stored.
      </footer>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div className="animate-slide-up fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-xl bg-[#0F3D3E] px-4 py-3 text-xs font-semibold text-white shadow-xl ring-1 ring-teal-400/30">
          <CheckCircle2 className="h-4 w-4 text-emerald-300" />
          <span>{toast}</span>
        </div>
      )}

      <ApiContractDrawer
        open={apiDrawerOpen}
        onClose={() => setApiDrawerOpen(false)}
        engineMode={engineMode}
        healthOk={healthOk}
        latencyMs={latencyMs}
        logs={logs}
      />
    </div>
  );
}
