import { NextResponse } from "next/server";
import { getDashboardData } from "@/lib/server-store";

export async function GET(request: Request) {
  // Accessing request data keeps this mutable dashboard at request time when
  // Next.js Cache Components are enabled.
  void request.url;
  return NextResponse.json(await getDashboardData());
}
