import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { getDashboardOverview } from "@/lib/cms-service";

export async function GET(req: NextRequest) {
  return withAdmin(req, async () => {
    const overview = await getDashboardOverview();
    return NextResponse.json(overview);
  });
}
