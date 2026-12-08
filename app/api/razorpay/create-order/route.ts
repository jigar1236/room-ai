import { NextResponse } from "next/server";

export async function POST() {
  // Do not advertise success until checkout can return a real, persisted order.
  return NextResponse.json({ error: "Credit purchases are not available yet." }, { status: 503 });
}
