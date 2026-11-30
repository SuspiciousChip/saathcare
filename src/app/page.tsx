"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { ApiContractDrawer } from "@/components/ApiContractDrawer";
import { CareWorkflow, CareWorkspaceIntro } from "@/components/CareWorkspaceIntro";
import { CheckInComposer } from "@/components/CheckInComposer";
import { FamilyDashboard } from "@/components/FamilyDashboard";
import { ProductHeader } from "@/components/ProductHeader";
import { TechnicalDisclosure } from "@/components/TechnicalDisclosure";
import { ApiLogEntry, checkBackendHealth, fetchDashboard, submitCheckIn, updateTask } from "@/lib/api";
import { getCheckInConfirmation } from "@/lib/care-feedback";
import { DashboardResponse, TaskStatus } from "@/lib/types";

const EMPTY_DASHBOARD: DashboardResponse = {
  checkIns: [],
  tasks: [],
  counts: { open: 0, completed: 0, urgent: 0, totalCheckIns: 0 },
};

export default function Home() {
  const [healthOk, setHealthOk] = useState<boolean | null>(null);
  const [dashboardStatus, setDashboardStatus] = useState<"loading" | "ready" | "error">("loading");
  const [loadError, setLoadError] = useState<string | null>(null);
  const [dashboard, setDashboard] = useState<DashboardResponse>(EMPTY_DASHBOARD);
  const [logs, setLogs] = useState<ApiLogEntry[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [highlightedCheckInId, setHighlightedCheckInId] = useState<string | null>(null);
  const [apiDrawerOpen, setApiDrawerOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const generationRef = useRef(0);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => setToast((current) => current === message ? null : current), 3200);
  }, []);

  const loadDashboard = useCallback(async () => {
    const generation = ++generationRef.current;
    const health = await checkBackendHealth();
    if (generation !== generationRef.current) return;
    setHealthOk(health.ok);
    try {
      const result = await fetchDashboard();
      if (generation !== generationRef.current) return;
      setDashboard(result.data);
      setLogs((current) => [result.log, ...current].slice(0, 20));
      setLoadError(null);
      setDashboardStatus("ready");
    } catch (caught) {
      if (generation !== generationRef.current) return;
      setLoadError(caught instanceof Error ? caught.message : "The care workspace could not be loaded.");
      setDashboardStatus("error");
    }
  }, []);

  useEffect(() => {
    queueMicrotask(() => void loadDashboard());
    return () => { generationRef.current += 1; };
  }, [loadDashboard]);

  const handleSubmit = async (input: { parentName: string; city: string; message: string }) => {
    setIsSubmitting(true);
    try {
      const result = await submitCheckIn(input);
      if (result.dashboard) setDashboard(result.dashboard);
      setLogs((current) => [result.log, ...current].slice(0, 20));
      setHighlightedCheckInId(result.checkIn.id);
      setLoadError(result.refreshError ?? null);
      showToast(getCheckInConfirmation({ urgent: result.checkIn.urgent, taskCount: result.createdTasks.length }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAssignTask = async (taskId: string, assignee: string | null) => {
    const result = await updateTask(taskId, { assignee });
    if (result.dashboard) setDashboard(result.dashboard);
    setLogs((current) => [result.log, ...current].slice(0, 20));
    if (result.refreshError) setLoadError(result.refreshError);
  };

  const handleToggleTaskStatus = async (taskId: string, status: TaskStatus) => {
    const result = await updateTask(taskId, { status });
    if (result.dashboard) setDashboard(result.dashboard);
    setLogs((current) => [result.log, ...current].slice(0, 20));
    if (result.refreshError) setLoadError(result.refreshError);
  };

  return (
    <div className="product-shell" id="top">
      <div inert={apiDrawerOpen || undefined}>
        <ProductHeader healthOk={healthOk} onOpenTechnicalDetails={() => setApiDrawerOpen(true)} />
        <main>
          <section className="product-hero site-wrap">
            <CareWorkspaceIntro />
            <CheckInComposer onSubmit={handleSubmit} isSubmitting={isSubmitting} />
            <CareWorkflow />
          </section>

          <section className="workspace-section" id="workspace">
            <div className="site-wrap">
              {loadError && (
                <div className="load-error" role="alert">
                  <TriangleAlert aria-hidden="true" />
                  <span>{loadError} Your entered data has not been replaced with invented content.</span>
                  <button type="button" onClick={() => void loadDashboard()}>Try again</button>
                </div>
              )}
              {dashboardStatus === "loading" ? (
                <div className="workspace-loading" role="status">Loading care workspace</div>
              ) : dashboardStatus === "ready" ? <FamilyDashboard
                checkIns={dashboard.checkIns}
                tasks={dashboard.tasks}
                counts={dashboard.counts}
                highlightedCheckInId={highlightedCheckInId}
                onHighlightCheckIn={setHighlightedCheckInId}
                onAssignTask={handleAssignTask}
                onToggleTaskStatus={handleToggleTaskStatus}
              /> : null}
            </div>
          </section>

          <section className="technical-section"><div className="site-wrap"><TechnicalDisclosure /></div></section>
        </main>
        <footer className="product-footer">
          <div className="site-wrap">
            <span>SaathCare</span>
            <p>Care coordination support, not medical diagnosis or emergency response.</p>
            <button type="button" onClick={() => setApiDrawerOpen(true)}>Technical details</button>
          </div>
        </footer>
      </div>

      {toast && <div className="product-toast" role="status"><CheckCircle2 aria-hidden="true" />{toast}</div>}
      <ApiContractDrawer open={apiDrawerOpen} onClose={() => setApiDrawerOpen(false)} healthOk={healthOk === true} logs={logs} />
    </div>
  );
}
