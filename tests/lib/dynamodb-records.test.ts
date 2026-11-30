import { describe, expect, it } from "vitest";

import {
  checkInToItem,
  itemToCheckIn,
  itemToTask,
  taskToItem,
} from "@/lib/dynamodb-records";
import { CareTask, CheckIn } from "@/lib/types";

const checkIn: CheckIn = {
  id: "chk-1",
  parentName: "Demo Parent",
  city: "Pune",
  message: "My tablets are running out.",
  urgent: false,
  urgentMatches: [],
  detectedCategories: ["medication"],
  createdAt: "2026-11-30T12:00:00.000Z",
};

const task: CareTask = {
  id: "tsk-1",
  checkInId: "chk-1",
  parentName: "Demo Parent",
  category: "medication",
  title: "Refill prescribed medication",
  description: "Detected from a check-in",
  matchedRule: "medication.deterministic",
  status: "open",
  assignee: null,
  urgent: false,
  createdAt: "2026-11-30T12:00:00.000Z",
  completedAt: null,
};

describe("DynamoDB record mapping", () => {
  it("round-trips a check-in without changing its API shape", () => {
    const item = checkInToItem("demo", checkIn);

    expect(item.workspace_id).toBe("demo");
    expect(item.record_key).toBe("CHECKIN#2026-11-30T12:00:00.000Z#chk-1");
    expect(itemToCheckIn(item)).toEqual(checkIn);
  });

  it("round-trips a task and keeps its directly addressable key", () => {
    const item = taskToItem("demo", task);

    expect(item.workspace_id).toBe("demo");
    expect(item.record_key).toBe("TASK#tsk-1");
    expect(itemToTask(item)).toEqual(task);
  });
});
