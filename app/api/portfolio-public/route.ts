import { NextResponse } from "next/server";
import { assemblePortfolioPayload } from "@portfolio/cms/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const payload = await assemblePortfolioPayload("published");
  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
