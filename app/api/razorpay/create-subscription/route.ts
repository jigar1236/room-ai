import { NextResponse } from "next/server";

export async function POST() {
  // Keep paid signup disabled until plan mapping and renewal reconciliation are verified.
  return NextResponse.json({ error: "Paid subscriptions are not available yet." }, { status: 503 });
}
