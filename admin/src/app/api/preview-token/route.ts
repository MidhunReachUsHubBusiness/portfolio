import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { signPreviewToken } from "@portfolio/cms/preview-token";

export async function POST(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      const body = (await req.json().catch(() => ({}))) as {
        section?: string;
        slug?: string;
        theme?: "light" | "dark";
      };
      const token = signPreviewToken({
        sub: actor.id,
        section: body.section,
        slug: body.slug,
        theme: body.theme,
      });
      const portfolioUrl = (
        process.env.PORTFOLIO_URL ||
        process.env.NEXT_PUBLIC_PORTFOLIO_URL ||
        "http://localhost:3000"
      )
        .trim()
        .replace(/\/$/, "");

      const params = new URLSearchParams({ token });
      if (body.section) params.set("section", body.section);
      if (body.slug) params.set("slug", body.slug);
      if (body.theme) params.set("theme", body.theme);

      return NextResponse.json({
        token,
        previewUrl: `${portfolioUrl}/preview?${params.toString()}`,
      });
    },
    { mutate: true },
  );
}
