import { NextRequest, NextResponse } from "next/server";
import { createCheckInRecord, getCheckInRecords } from "@/lib/server-store";

export async function GET(request: Request) {
  void request.url;
  return NextResponse.json({ checkIns: await getCheckInRecords() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parentName =
      typeof body?.parentName === "string" ? body.parentName.trim() : "";
    const message =
      typeof body?.message === "string" ? body.message.trim() : "";
    if (body?.city !== undefined && typeof body.city !== "string") {
      return NextResponse.json(
        { error: "City must be text." },
        { status: 400 }
      );
    }

    const city = typeof body?.city === "string" ? body.city.trim() : "";

    if (!parentName) {
      return NextResponse.json(
        { error: "Author / parent name is required." },
        { status: 400 }
      );
    }

    if (parentName.length > 80) {
      return NextResponse.json(
        { error: "Author / parent name must be 80 characters or fewer." },
        { status: 400 }
      );
    }

    if (city.length > 80) {
      return NextResponse.json(
        { error: "City must be 80 characters or fewer." },
        { status: 400 }
      );
    }

    if (!message) {
      return NextResponse.json(
        { error: "Check-in update cannot be empty." },
        { status: 400 }
      );
    }

    if (message.length > 2000) {
      return NextResponse.json(
        { error: "Check-in update must be 2,000 characters or fewer." },
        { status: 400 }
      );
    }

    const result = await createCheckInRecord({ parentName, city, message });
    return NextResponse.json(
      {
        checkIn: result.checkIn,
        tasks: result.createdTasks,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }
}
