import { describe, expect, it } from "vitest";

import { createEmptyCareData } from "@/lib/care-engine";

describe("empty care data", () => {
  it("creates independent empty collections for a fresh household", () => {
    const first = createEmptyCareData();
    const second = createEmptyCareData();

    expect(first).toEqual({ checkIns: [], tasks: [] });
    expect(second).toEqual({ checkIns: [], tasks: [] });
    expect(first.checkIns).not.toBe(second.checkIns);
    expect(first.tasks).not.toBe(second.tasks);
  });
});
