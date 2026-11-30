import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { GET as getCheckIns, POST } from "@/app/api/check-ins/route";
import { GET as getDashboard } from "@/app/api/dashboard/route";
import { PATCH } from "@/app/api/tasks/[id]/route";

function request(url: string, method: string, body: unknown) {
  return new NextRequest(url, {
    method,
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("SaathCare Node API validation", () => {
  it("starts with an empty dashboard and zero real counts", async () => {
    const response = await getDashboard(
      new NextRequest("http://localhost/api/dashboard")
    );

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      checkIns: [],
      tasks: [],
      counts: { open: 0, completed: 0, urgent: 0, totalCheckIns: 0 },
    });
  });

  it("serves the dashboard from the request-time route", async () => {
    const response = await getDashboard(
      new NextRequest("http://localhost/api/dashboard")
    );
    expect(response.status).toBe(200);
  });

  it("rejects a check-in with an overlong parent name", async () => {
    const response = await POST(
      request("http://localhost/api/check-ins", "POST", {
        parentName: "A".repeat(81),
        city: "Jaipur",
        message: "Everything is fine today.",
      })
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Author / parent name must be 80 characters or fewer.",
    });
  });

  it("rejects a malformed city", async () => {
    const response = await POST(
      request("http://localhost/api/check-ins", "POST", {
        parentName: "Kamla Devi",
        city: 123,
        message: "Everything is fine today.",
      })
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "City must be text.",
    });
  });

  it("rejects an overlong city", async () => {
    const response = await POST(
      request("http://localhost/api/check-ins", "POST", {
        parentName: "Kamla Devi",
        city: "J".repeat(81),
        message: "Everything is fine today.",
      })
    );

    expect(response.status).toBe(400);
  });

  it("preserves an omitted location as empty", async () => {
    const response = await POST(
      request("http://localhost/api/check-ins", "POST", {
        parentName: "Maa",
        city: "   ",
        message: "Everything is fine today.",
      })
    );
    const created = await response.json();

    expect(response.status).toBe(201);
    expect(created.checkIn.city).toBe("");
  });

  it("detects 'fell' as urgent and lists the new check-in", async () => {
    const createResponse = await POST(
      request("http://localhost/api/check-ins", "POST", {
        parentName: "Kamla Devi",
        city: "Jaipur",
        message: "I fell yesterday but I am awake now.",
      })
    );
    const created = await createResponse.json();

    expect(created.checkIn.urgent).toBe(true);
    expect(created.checkIn.urgentMatches).toContain("fell");

    const listResponse = await getCheckIns(
      new NextRequest("http://localhost/api/check-ins")
    );
    const listed = await listResponse.json();
    expect(listResponse.status).toBe(200);
    expect(listed.checkIns[0].id).toBe(created.checkIn.id);
  });

  it("rejects an empty task patch", async () => {
    const response = await PATCH(
      request("http://localhost/api/tasks/tsk-202", "PATCH", {}),
      { params: Promise.resolve({ id: "tsk-202" }) }
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Provide an assignee or status to update.",
    });
  });

  it("rejects a blank assignee", async () => {
    const response = await PATCH(
      request("http://localhost/api/tasks/tsk-202", "PATCH", {
        assignee: "   ",
      }),
      { params: Promise.resolve({ id: "tsk-202" }) }
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      error: "Assignee cannot be blank.",
    });
  });

  it("runs the check-in to task-completion workflow", async () => {
    const createResponse = await POST(
      request("http://localhost/api/check-ins", "POST", {
        parentName: "Kamla Devi",
        city: "Jaipur",
        message:
          "My BP tablets will finish in two days. The doctor asked me to return on Friday. I have chest pain.",
      })
    );
    const created = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(created.checkIn.urgent).toBe(true);
    expect(created.tasks).toHaveLength(2);

    const taskId = created.tasks[0].id as string;
    const updateResponse = await PATCH(
      request(`http://localhost/api/tasks/${taskId}`, "PATCH", {
        assignee: "Aarav",
        status: "completed",
      }),
      { params: Promise.resolve({ id: taskId }) }
    );
    const updated = await updateResponse.json();

    expect(updateResponse.status).toBe(200);
    expect(updated.assignee).toBe("Aarav");
    expect(updated.status).toBe("completed");
    expect(updated.completedAt).toEqual(expect.any(String));

    const dashboardResponse = await getDashboard(
      new NextRequest("http://localhost/api/dashboard")
    );
    const dashboard = await dashboardResponse.json();
    expect(dashboard.checkIns[0].id).toBe(created.checkIn.id);
    expect(dashboard.tasks.find((task: { id: string }) => task.id === taskId)).toMatchObject({
      assignee: "Aarav",
      status: "completed",
    });
  });
});
