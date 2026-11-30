import { describe, expect, it } from "vitest";

import { getCheckInConfirmation } from "@/lib/care-feedback";

describe("check-in confirmation", () => {
  it("does not claim tasks exist for an urgent check-in with no task category", () => {
    expect(getCheckInConfirmation({ urgent: true, taskCount: 0 })).toBe(
      "Urgent language detected. Review the saved check-in."
    );
  });

  it("names urgent tasks when they were created", () => {
    expect(getCheckInConfirmation({ urgent: true, taskCount: 2 })).toBe(
      "Urgent language detected. Review the 2 new care tasks."
    );
  });
});
