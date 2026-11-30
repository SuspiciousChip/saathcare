import { CareTask, CheckIn, DashboardResponse, TaskStatus } from "./types";

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}`;
}

export interface ApiLogEntry {
  id: string;
  method: "GET" | "POST" | "PATCH";
  path: string;
  status: number;
  timestamp: string;
  payload?: unknown;
  responseSummary: string;
}

async function requireOk(response: Response, label: string): Promise<Response> {
  if (!response.ok) {
    throw new Error(`${label} failed (${response.status})`);
  }
  return response;
}

export async function checkBackendHealth(): Promise<{ ok: boolean }> {
  try {
    const response = await fetch("/api/health", { cache: "no-store" });
    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}

export async function fetchDashboard(): Promise<{
  data: DashboardResponse;
  log: ApiLogEntry;
}> {
  const response = await requireOk(
    await fetch("/api/dashboard", { cache: "no-store" }),
    "GET /api/dashboard"
  );
  const data: DashboardResponse = await response.json();
  return {
    data,
    log: {
      id: generateId("log"),
      method: "GET",
      path: "/api/dashboard",
      status: response.status,
      timestamp: new Date().toISOString(),
      responseSummary: `${data.counts.open} open, ${data.counts.completed} completed, ${data.counts.urgent} urgent`,
    },
  };
}

export async function submitCheckIn(input: {
  parentName: string;
  city?: string;
  message: string;
}): Promise<{
  checkIn: CheckIn;
  createdTasks: CareTask[];
  dashboard?: DashboardResponse;
  refreshError?: string;
  log: ApiLogEntry;
}> {
  const response = await requireOk(
    await fetch("/api/check-ins", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    }),
    "POST /api/check-ins"
  );
  const payload = await response.json();
  let dashboard: DashboardResponse | undefined;
  let refreshError: string | undefined;
  try {
    dashboard = (await fetchDashboard()).data;
  } catch (error) {
    refreshError = error instanceof Error ? error.message : "Dashboard refresh failed.";
  }
  const createdTasks = payload.tasks ?? payload.createdTasks ?? [];
  return {
    checkIn: payload.checkIn ?? payload,
    createdTasks,
    dashboard,
    refreshError,
    log: {
      id: generateId("log"),
      method: "POST",
      path: "/api/check-ins",
      status: response.status,
      timestamp: new Date().toISOString(),
      payload: input,
      responseSummary: `Saved check-in and generated ${createdTasks.length} task(s)`,
    },
  };
}

export async function updateTask(
  taskId: string,
  patch: { assignee?: string | null; status?: TaskStatus }
): Promise<{
  task: CareTask;
  dashboard?: DashboardResponse;
  refreshError?: string;
  log: ApiLogEntry;
}> {
  const response = await requireOk(
    await fetch(`/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    }),
    `PATCH /api/tasks/${taskId}`
  );
  const task: CareTask = await response.json();
  let dashboard: DashboardResponse | undefined;
  let refreshError: string | undefined;
  try {
    dashboard = (await fetchDashboard()).data;
  } catch (error) {
    refreshError = error instanceof Error ? error.message : "Dashboard refresh failed.";
  }
  return {
    task,
    dashboard,
    refreshError,
    log: {
      id: generateId("log"),
      method: "PATCH",
      path: `/api/tasks/${taskId}`,
      status: response.status,
      timestamp: new Date().toISOString(),
      payload: patch,
      responseSummary: `Updated ${taskId}`,
    },
  };
}
