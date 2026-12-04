import { NextResponse, type NextRequest } from "next/server";
import { trackBooking } from "@/lib/database";

// POST keeps plate numbers out of addresses, browser history and server logs.
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const query = typeof body?.query === "string" ? body.query.slice(0, 40) : "";
  if (!query.trim()) return NextResponse.json({ error: "Missing query" }, { status: 400 });
  try {
    return NextResponse.json(await trackBooking(query));
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Unavailable" }, { status: 503 });
  }
}
