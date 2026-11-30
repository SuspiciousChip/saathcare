import { NextRequest, NextResponse } from "next/server";
import { updateTaskRecord } from "@/lib/server-store";
import { TaskStatus } from "@/lib/types";

const VALID_STATUSES: TaskStatus[] = ["open", "completed"];

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = await req.json();

    const patch: { assignee?: string | null; status?: TaskStatus } = {};

    if (body?.status !== undefined) {
      if (!VALID_STATUSES.includes(body.status)) {
        return NextResponse.json(
          { error: "Invalid task status. Must be 'open' or 'completed'." },
          { status: 400 }
        );
      }
      patch.status = body.status;
    }

    if (body?.assignee !== undefined) {
      if (body.assignee !== null && typeof body.assignee !== "string") {
        return NextResponse.json(
          { error: "Assignee must be a string or null." },
          { status: 400 }
        );
      }
      if (typeof body.assignee === "string") {
        const assignee = body.assignee.trim();
        if (!assignee) {
          return NextResponse.json(
            { error: "Assignee cannot be blank." },
            { status: 400 }
          );
        }
        if (assignee.length > 80) {
          return NextResponse.json(
            { error: "Assignee must be 80 characters or fewer." },
            { status: 400 }
          );
        }
        patch.assignee = assignee;
      } else {
        patch.assignee = null;
      }
    }

    if (patch.status === undefined && patch.assignee === undefined) {
      return NextResponse.json(
        { error: "Provide an assignee or status to update." },
        { status: 400 }
      );
    }

    const updated = await updateTaskRecord(id, patch);
    if (!updated) {
      return NextResponse.json(
        { error: `Task ${id} not found.` },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }
}
