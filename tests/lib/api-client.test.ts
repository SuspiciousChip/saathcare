import { afterEach, describe, expect, it, vi } from "vitest";

import {
  checkBackendHealth,
  fetchDashboard,
  submitCheckIn,
  updateTask,
} from "@/lib/api";

describe("same-origin Node API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("reports real health without fabricated mode or latency", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkBackendHealth();

    expect(fetchMock).toHaveBeenCalledWith("/api/health", { cache: "no-store" });
    expect(result).toEqual({ ok: true });
  });

  it("rejects a failed dashboard request with a useful status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("{}", { status: 503 }))
    );

    await expect(fetchDashboard()).rejects.toThrow(
      "GET /api/dashboard failed (503)"
    );
  });

  it("uses only same-origin endpoints for mutations", async () => {
    const dashboard = {
      checkIns: [],
      tasks: [],
      counts: { open: 0, completed: 0, urgent: 0, totalCheckIns: 0 },
    };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json(
          {
            checkIn: {
              id: "chk-1",
              parentName: "Maa",
              city: "Home",
              message: "All well",
              urgent: false,
              urgentMatches: [],
              detectedCategories: [],
              createdAt: "2026-11-30T00:00:00.000Z",
            },
            tasks: [],
          },
          { status: 201 }
        )
      )
      .mockResolvedValueOnce(Response.json(dashboard))
      .mockResolvedValueOnce(
        Response.json({ id: "tsk-1", status: "completed", assignee: null })
      )
      .mockResolvedValueOnce(Response.json(dashboard));
    vi.stubGlobal("fetch", fetchMock);

    await submitCheckIn({ parentName: "Maa", message: "All well" });
    await updateTask("tsk-1", { status: "completed" });

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/check-ins",
      "/api/dashboard",
      "/api/tasks/tsk-1",
      "/api/dashboard",
    ]);
  });
});
