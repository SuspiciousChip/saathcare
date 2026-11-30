import {
  analyzeCheckInText,
  computeDashboard,
  createInitialSeedData,
} from "./care-engine";
import { CareTask, CheckIn, DashboardResponse, TaskStatus } from "./types";

const STORAGE_KEY = "saathcare_demo_state_v1";

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined") {
    if (typeof crypto.randomUUID === "function") {
      return `${prefix}-${crypto.randomUUID()}`;
    }
    if (typeof crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      bytes[6] = (bytes[6] & 0x0f) | 0x40;
      bytes[8] = (bytes[8] & 0x3f) | 0x80;
      const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
      return `${prefix}-${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export interface ApiLogEntry {
  id: string;
  method: "GET" | "POST" | "PATCH";
  path: string;
  status: number;
  mode: "local" | "remote";
  timestamp: string;
  payload?: unknown;
  responseSummary: string;
}

const API_BASE =
  typeof process !== "undefined" ? process.env.NEXT_PUBLIC_API_URL || "" : "";

function readLocalState(): { checkIns: CheckIn[]; tasks: CareTask[] } {
  if (typeof window === "undefined") {
    return createInitialSeedData();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialSeedData();
  }
}

function writeLocalState(state: { checkIns: CheckIn[]; tasks: CareTask[] }) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
}

export function resetLocalDemoState(): DashboardResponse {
  const seed = createInitialSeedData();
  writeLocalState(seed);
  return computeDashboard(seed.checkIns, seed.tasks);
}

export async function checkBackendHealth(
  useRemote: boolean
): Promise<{ ok: boolean; mode: "local" | "remote"; latencyMs: number }> {
  const start = performance.now();
  if (useRemote && API_BASE) {
    try {
      const res = await fetch(`${API_BASE}/api/health`, { cache: "no-store" });
      return {
        ok: res.ok,
        mode: "remote",
        latencyMs: Math.round(performance.now() - start),
      };
    } catch {
      return {
        ok: false,
        mode: "remote",
        latencyMs: Math.round(performance.now() - start),
      };
    }
  }
  return {
    ok: true,
    mode: "local",
    latencyMs: Math.round(performance.now() - start) + 4,
  };
}

export async function fetchDashboard(
  useRemote: boolean
): Promise<{ data: DashboardResponse; log: ApiLogEntry }> {
  const now = new Date().toISOString();
  if (useRemote && API_BASE) {
    const res = await fetch(`${API_BASE}/api/dashboard`, { cache: "no-store" });
    if (!res.ok) throw new Error(`GET /api/dashboard failed (${res.status})`);
    const data: DashboardResponse = await res.json();
    return {
      data,
      log: {
        id: `log-${Date.now()}`,
        method: "GET",
        path: "/api/dashboard",
        status: res.status,
        mode: "remote",
        timestamp: now,
        responseSummary: `${data.counts.open} open, ${data.counts.completed} completed, ${data.counts.urgent} urgent`,
      },
    };
  }

  const state = readLocalState();
  const data = computeDashboard(state.checkIns, state.tasks);
  return {
    data,
    log: {
      id: `log-${Date.now()}`,
      method: "GET",
      path: "/api/dashboard",
      status: 200,
      mode: "local",
      timestamp: now,
      responseSummary: `${data.counts.open} open, ${data.counts.completed} completed, ${data.counts.urgent} urgent`,
    },
  };
}

export async function submitCheckIn(
  input: { parentName: string; city?: string; message: string },
  useRemote: boolean
): Promise<{
  checkIn: CheckIn;
  createdTasks: CareTask[];
  dashboard?: DashboardResponse;
  refreshError?: string;
  log: ApiLogEntry;
}> {
  const now = new Date().toISOString();
  if (useRemote && API_BASE) {
    const res = await fetch(`${API_BASE}/api/check-ins`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    if (!res.ok) throw new Error(`POST /api/check-ins failed (${res.status})`);
    const payload = await res.json();
    let dashboard: DashboardResponse | undefined;
    let refreshError: string | undefined;
    try {
      const dashRes = await fetchDashboard(true);
      dashboard = dashRes.data;
    } catch (err) {
      refreshError =
        err instanceof Error ? err.message : "Dashboard refresh failed.";
    }
    return {
      checkIn: payload.checkIn ?? payload,
      createdTasks: payload.tasks ?? payload.createdTasks ?? [],
      dashboard,
      refreshError,
      log: {
        id: generateId("log"),
        method: "POST",
        path: "/api/check-ins",
        status: res.status,
        mode: "remote",
        timestamp: now,
        payload: input,
        responseSummary: `Saved check-in & generated ${(payload.tasks ?? []).length} task(s)`,
      },
    };
  }

  const state = readLocalState();
  const analysis = analyzeCheckInText(input.message);
  const checkInId = generateId("chk");

  const checkIn: CheckIn = {
    id: checkInId,
    parentName: input.parentName.trim(),
    city: input.city?.trim() || "Home",
    message: input.message.trim(),
    urgent: analysis.urgent,
    urgentMatches: analysis.urgentMatches,
    detectedCategories: analysis.categories.map((c) => c.category),
    createdAt: now,
  };

  const createdTasks: CareTask[] = analysis.categories.map((cat) => ({
    id: generateId("tsk"),
    checkInId,
    parentName: checkIn.parentName,
    category: cat.category,
    title: cat.proposedTitle,
    description: cat.proposedDescription,
    matchedRule: `${cat.category}.deterministic`,
    status: "open",
    assignee: null,
    urgent: analysis.urgent,
    createdAt: now,
    completedAt: null,
  }));

  const nextState = {
    checkIns: [checkIn, ...state.checkIns],
    tasks: [...createdTasks, ...state.tasks],
  };
  writeLocalState(nextState);

  return {
    checkIn,
    createdTasks,
    dashboard: computeDashboard(nextState.checkIns, nextState.tasks),
    log: {
      id: `log-${Date.now()}`,
      method: "POST",
      path: "/api/check-ins",
      status: 201,
      mode: "local",
      timestamp: now,
      payload: input,
      responseSummary: `${createdTasks.length} task(s) created${analysis.urgent ? " + URGENT FLAG" : ""}`,
    },
  };
}

export async function updateTask(
  taskId: string,
  patch: { assignee?: string | null; status?: TaskStatus },
  useRemote: boolean
): Promise<{
  task: CareTask;
  dashboard?: DashboardResponse;
  refreshError?: string;
  log: ApiLogEntry;
}> {
  const now = new Date().toISOString();
  if (useRemote && API_BASE) {
    const res = await fetch(`${API_BASE}/api/tasks/${taskId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (!res.ok) throw new Error(`PATCH /api/tasks/${taskId} failed (${res.status})`);
    const task: CareTask = await res.json();
    let dashboard: DashboardResponse | undefined;
    let refreshError: string | undefined;
    try {
      const dashRes = await fetchDashboard(true);
      dashboard = dashRes.data;
    } catch (err) {
      refreshError =
        err instanceof Error ? err.message : "Dashboard refresh failed.";
    }
    return {
      task,
      dashboard,
      refreshError,
      log: {
        id: generateId("log"),
        method: "PATCH",
        path: `/api/tasks/${taskId}`,
        status: res.status,
        mode: "remote",
        timestamp: now,
        payload: patch,
        responseSummary: `Updated ${taskId} (${patch.status ?? "assigned"})`,
      },
    };
  }

  const state = readLocalState();
  let updatedTask: CareTask | null = null;

  const nextTasks = state.tasks.map((t) => {
    if (t.id !== taskId) return t;
    const nextStatus = patch.status ?? t.status;
    updatedTask = {
      ...t,
      assignee: patch.assignee !== undefined ? patch.assignee : t.assignee,
      status: nextStatus,
      completedAt:
        nextStatus === "completed"
          ? t.completedAt || now
          : patch.status === "open"
          ? null
          : t.completedAt,
    };
    return updatedTask;
  });

  if (!updatedTask) {
    throw new Error(`Task ${taskId} not found`);
  }

  const nextState = { ...state, tasks: nextTasks };
  writeLocalState(nextState);

  return {
    task: updatedTask,
    dashboard: computeDashboard(nextState.checkIns, nextState.tasks),
    log: {
      id: `log-${Date.now()}`,
      method: "PATCH",
      path: `/api/tasks/${taskId}`,
      status: 200,
      mode: "local",
      timestamp: now,
      payload: patch,
      responseSummary: `Updated ${taskId} → ${patch.assignee ? `owner=${patch.assignee}` : `status=${patch.status}`}`,
    },
  };
}
