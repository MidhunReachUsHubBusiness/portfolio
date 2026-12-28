import { NextRequest, NextResponse } from "next/server";
import { CmsError, requireAdmin, type AdminActor } from "@/lib/cms-service";

export function assertSameOrigin(req: NextRequest): void {
  const origin = req.headers.get("origin");
  if (!origin) return;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  if (!host) return;
  try {
    const originHost = new URL(origin).host;
    if (originHost !== host) {
      throw new CmsError("Cross-origin mutation rejected", 403);
    }
  } catch (err) {
    if (err instanceof CmsError) throw err;
    throw new CmsError("Invalid origin header", 403);
  }
}

export async function withAdmin(
  req: NextRequest,
  handler: (actor: AdminActor) => Promise<Response>,
  options?: { mutate?: boolean },
): Promise<Response> {
  try {
    if (options?.mutate) {
      assertSameOrigin(req);
    }
    const actor = await requireAdmin();
    return await handler(actor);
  } catch (err) {
    if (err instanceof CmsError) {
      return NextResponse.json(
        { error: err.message },
        { status: err.status },
      );
    }
    console.error("[Admin API Error]:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
