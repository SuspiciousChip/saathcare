import {
  analyzeCheckInText,
  computeDashboard,
  createInitialSeedData,
} from "./care-engine";
import { CareTask, CheckIn, DashboardResponse, TaskStatus } from "./types";

interface SaathCareStore {
  checkIns: CheckIn[];
  tasks: CareTask[];
}

const globalForStore = globalThis as unknown as {
  __saathCareStore?: SaathCareStore;
};

function getStore(): SaathCareStore {
  if (!globalForStore.__saathCareStore) {
    globalForStore.__saathCareStore = createInitialSeedData();
  }
  return globalForStore.__saathCareStore;
}

export function getDashboardData(): DashboardResponse {
  const store = getStore();
  return computeDashboard(store.checkIns, store.tasks);
}

export function getCheckInRecords(): CheckIn[] {
  return [...getStore().checkIns];
}

export function createCheckInRecord(input: {
  parentName: string;
  city?: string;
  message: string;
}): { checkIn: CheckIn; createdTasks: CareTask[] } {
  const store = getStore();
  const now = new Date().toISOString();
  const analysis = analyzeCheckInText(input.message);
  const checkInId = `chk-${crypto.randomUUID()}`;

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
    id: `tsk-${crypto.randomUUID()}`,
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

  store.checkIns = [checkIn, ...store.checkIns];
  store.tasks = [...createdTasks, ...store.tasks];

  return { checkIn, createdTasks };
}

export function updateTaskRecord(
  taskId: string,
  patch: { assignee?: string | null; status?: TaskStatus }
): CareTask | null {
  const store = getStore();
  const now = new Date().toISOString();
  let updated: CareTask | null = null;

  store.tasks = store.tasks.map((t) => {
    if (t.id !== taskId) return t;
    const nextStatus = patch.status ?? t.status;
    updated = {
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
    return updated;
  });

  return updated;
}
