import { NextResponse } from "next/server";
import { connectDB, isDbConfigured } from "@portfolio/cms/db";

export async function GET() {
  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, database: "unconfigured" },
      { status: 503 },
    );
  }
  try {
    await connectDB();
    return NextResponse.json({ ok: true, database: "connected" });
  } catch {
    return NextResponse.json(
      { ok: false, database: "unreachable" },
      { status: 503 },
    );
  }
}
