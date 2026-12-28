import bcrypt from "bcryptjs";
import { NextRequest, NextResponse } from "next/server";
import { withAdmin } from "@/lib/api-utils";
import { CmsError, logActivity } from "@/lib/cms-service";
import { connectDB } from "@portfolio/cms/db";
import { ActivityLogModel, AdminModel } from "@portfolio/cms/models";
import { changePasswordSchema } from "@portfolio/cms/schemas";
import { sanitizePlainText } from "@portfolio/cms/sanitize";

export async function GET(req: NextRequest) {
  return withAdmin(req, async (actor) => {
    await connectDB();
    const [admin, logs] = await Promise.all([
      AdminModel.findById(actor.id)
        .select("email name role lastLoginAt passwordChangedAt createdAt")
        .lean(),
      ActivityLogModel.find().sort({ createdAt: -1 }).limit(30).lean(),
    ]);
    if (!admin) throw new CmsError("Admin not found", 404);
    return NextResponse.json({
      admin: {
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
        role: admin.role,
        lastLoginAt: admin.lastLoginAt?.toISOString() ?? null,
        passwordChangedAt: admin.passwordChangedAt?.toISOString() ?? null,
        createdAt: admin.createdAt.toISOString(),
      },
      activityLogs: logs.map((l) => ({
        id: String(l._id),
        action: l.action,
        entityType: l.entityType,
        summary: l.summary,
        actorEmail: l.actorEmail,
        ip: l.ip || "",
        createdAt: l.createdAt.toISOString(),
      })),
    });
  });
}

export async function PATCH(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      await connectDB();
      const body = (await req.json()) as { name?: string; email?: string };
      const admin = await AdminModel.findById(actor.id);
      if (!admin) throw new CmsError("Admin not found", 404);

      if (typeof body.name === "string" && body.name.trim()) {
        admin.name = sanitizePlainText(body.name.trim(), 80);
      }
      if (typeof body.email === "string" && body.email.trim()) {
        const nextEmail = body.email.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextEmail)) {
          throw new CmsError("Invalid email address", 400);
        }
        admin.email = nextEmail;
      }
      await admin.save();

      await logActivity({
        action: "account.update",
        entityType: "admin",
        entityId: actor.id,
        summary: `Updated admin profile (${admin.email})`,
        actor,
      });

      return NextResponse.json({
        admin: {
          id: String(admin._id),
          email: admin.email,
          name: admin.name,
        },
      });
    },
    { mutate: true },
  );
}

export async function POST(req: NextRequest) {
  return withAdmin(
    req,
    async (actor) => {
      await connectDB();
      const body = await req.json();
      const parsed = changePasswordSchema.safeParse(body);
      if (!parsed.success) {
        throw new CmsError(
          parsed.error.issues[0]?.message || "Invalid password input",
          400,
        );
      }

      const admin = await AdminModel.findById(actor.id);
      if (!admin) throw new CmsError("Admin not found", 404);

      const matches = await bcrypt.compare(
        parsed.data.currentPassword,
        admin.passwordHash,
      );
      if (!matches) {
        throw new CmsError("Current password is incorrect", 400);
      }

      admin.passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
      admin.passwordChangedAt = new Date();
      admin.tokenVersion = (admin.tokenVersion ?? 1) + 1;
      await admin.save();

      await logActivity({
        action: "account.password_change",
        entityType: "admin",
        entityId: actor.id,
        summary: "Admin password changed; active sessions rotated",
        actor,
      });

      return NextResponse.json({
        changed: true,
        requireRelogin: true,
      });
    },
    { mutate: true },
  );
}
