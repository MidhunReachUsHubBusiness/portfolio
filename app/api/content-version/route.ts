import { NextResponse } from "next/server";
import { getPublishedVersionToken } from "@portfolio/cms/queries";

export const dynamic = "force-dynamic";

export async function GET() {
  const version = await getPublishedVersionToken();
  return NextResponse.json(
    { version },
    {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    },
  );
}
