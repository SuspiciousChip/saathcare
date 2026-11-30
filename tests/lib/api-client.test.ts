import { afterEach, describe, expect, it, vi } from "vitest";

import { checkBackendHealth } from "@/lib/api";

describe("same-origin Node API client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("uses the bundled same-origin health endpoint when remote mode is enabled", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await checkBackendHealth(true);

    expect(fetchMock).toHaveBeenCalledWith("/api/health", { cache: "no-store" });
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("remote");
  });
});
