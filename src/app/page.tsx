"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
} from "lucide-react";
import { ApiContractDrawer } from "@/components/ApiContractDrawer";
import { CheckInComposer } from "@/components/CheckInComposer";
import { FamilyDashboard } from "@/components/FamilyDashboard";
import { HeaderBar } from "@/components/HeaderBar";
import { UrgentAlertBanner } from "@/components/UrgentAlertBanner";
import {
  ApiLogEntry,
  checkBackendHealth,
  fetchDashboard,
  submitCheckIn,
  updateTask,
} from "@/lib/api";
import { DashboardResponse, TaskStatus } from "@/lib/types";

export default function Home() {
  const [healthOk, setHealthOk] = useState(true);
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
  const requestGenRef = useRef(0);
  const activeSubmissionIdRef = useRef(0);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  }, []);

  const loadAll = useCallback(
    async (gen: number) => {
      const health = await checkBackendHealth();
      if (requestGenRef.current !== gen) return;
      setHealthOk(health.ok);

      try {
        const { data, log } = await fetchDashboard();
        if (requestGenRef.current !== gen) return;
        setDashboard(data);
        setLogs((prev) => [log, ...prev].slice(0, 20));
      } catch {
        if (requestGenRef.current !== gen) return;
        setHealthOk(false);
        showToast("Care workspace is unavailable. Please try again.");
      }
    },
    [showToast]
  );

  useEffect(() => {
    const gen = ++requestGenRef.current;
    loadAll(gen);
    return () => {
      requestGenRef.current += 1;
      activeSubmissionIdRef.current += 1;
      setIsSubmitting(false);
    };
  }, [loadAll]);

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
      const res = await submitCheckIn(input);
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
    const res = await updateTask(taskId, { assignee });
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
    const res = await updateTask(taskId, { status: nextStatus });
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
        onOpenApiDrawer={() => setApiDrawerOpen(true)}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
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
        healthOk={healthOk}
        logs={logs}
      />
    </div>
  );
}
