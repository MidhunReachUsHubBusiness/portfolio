import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { CmsError, moveSkillGridPosition } from "@/lib/cms-service";

export async function POST(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      const body = (await req.json()) as {
        skillId?: string;
        targetRow?: number;
        targetColumn?: number;
        publishImmediately?: boolean;
      };
      if (!body.skillId || !body.targetRow || !body.targetColumn) {
        throw new CmsError(
          "skillId, targetRow, and targetColumn are required",
          400,
        );
      }
      const items = await moveSkillGridPosition({
        skillId: body.skillId,
        targetRow: Number(body.targetRow),
        targetColumn: Number(body.targetColumn),
        publishImmediately: Boolean(body.publishImmediately),
        actor,
      });
      return NextResponse.json({ items });
    },
    { mutate: true },
  );
}
