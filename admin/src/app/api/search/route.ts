import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { searchAdminContent } from "@/lib/cms-service";

export async function GET(req: NextRequest) {
  return withAdmin(req, async () => {
    const q = req.nextUrl.searchParams.get("q") || "";
    const results = await searchAdminContent(q);
    return NextResponse.json({ results });
  });
}
