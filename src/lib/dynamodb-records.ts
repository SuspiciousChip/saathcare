import { CareTask, CheckIn } from "./types";

export type SaathCareItem = Record<string, unknown> & {
  workspace_id: string;
  record_key: string;
  record_type: "check_in" | "task";
};

export function checkInToItem(workspaceId: string, checkIn: CheckIn): SaathCareItem {
  return {
    workspace_id: workspaceId,
    record_key: `CHECKIN#${checkIn.createdAt}#${checkIn.id}`,
    record_type: "check_in",
    ...checkIn,
  };
}

export function taskToItem(workspaceId: string, task: CareTask): SaathCareItem {
  return {
    workspace_id: workspaceId,
    record_key: `TASK#${task.id}`,
    record_type: "task",
    ...task,
  };
}

export function itemToCheckIn(item: Record<string, unknown>): CheckIn {
  return {
    id: item.id as string,
    parentName: item.parentName as string,
    city: item.city as string,
    message: item.message as string,
    urgent: item.urgent as boolean,
    urgentMatches: item.urgentMatches as string[],
    detectedCategories: item.detectedCategories as CheckIn["detectedCategories"],
    createdAt: item.createdAt as string,
  };
}

export function itemToTask(item: Record<string, unknown>): CareTask {
  return {
    id: item.id as string,
    checkInId: item.checkInId as string,
    parentName: item.parentName as string,
    category: item.category as CareTask["category"],
    title: item.title as string,
    description: item.description as string,
    matchedRule: item.matchedRule as string,
    status: item.status as CareTask["status"],
    assignee: item.assignee as string | null,
    urgent: item.urgent as boolean,
    createdAt: item.createdAt as string,
    completedAt: item.completedAt as string | null,
  };
}
