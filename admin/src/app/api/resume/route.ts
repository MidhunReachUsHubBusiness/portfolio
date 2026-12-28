import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { getSingleton, updateSingleton } from "@/lib/cms-service";
import type { SiteSettingsData } from "@portfolio/cms";

export async function POST(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      const body = (await req.json()) as {
        resumeUrl: string;
        resumeFileName: string;
        resumeMediaId: string;
        comingSoon?: boolean;
        publishImmediately?: boolean;
      };

      const current = await getSingleton("siteSettings");
      const draft = { ...(current.draft as SiteSettingsData) };
      draft.resumeUrl = body.resumeUrl ?? "";
      draft.resumeFileName = body.resumeFileName ?? "";
      draft.resumeMediaId = body.resumeMediaId ?? "";
      draft.resumeComingSoon =
        typeof body.comingSoon === "boolean"
          ? body.comingSoon
          : !body.resumeUrl;

      // Sync the Resume social link automatically
      draft.socialLinks = draft.socialLinks.map((link) =>
        link.kind === "resume"
          ? {
              ...link,
              url: draft.resumeUrl,
              comingSoon: draft.resumeComingSoon || !draft.resumeUrl,
            }
          : link,
      );

      const result = await updateSingleton({
        type: "siteSettings",
        mode: body.publishImmediately ? "publish" : "draft",
        input: draft,
        expectedVersion: current.version,
        actor,
      });

      return NextResponse.json(result);
    },
    { mutate: true },
  );
}
