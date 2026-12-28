import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import { connectDB } from "@portfolio/cms/db";
import { ActivityLogModel, AdminModel, RateLimitModel } from "@portfolio/cms/models";
import { loginSchema } from "@portfolio/cms/schemas";
import { authConfig } from "@/auth.config";

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_WINDOW_MS = 15 * 60 * 1000;

async function checkAndIncrementRateLimit(key: string): Promise<{
  allowed: boolean;
  retryAfterSeconds: number;
}> {
  const now = new Date();
  const record = await RateLimitModel.findOne({ key });
  if (record && record.resetAt > now && record.count >= MAX_FAILED_ATTEMPTS) {
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(
        (record.resetAt.getTime() - now.getTime()) / 1000,
      ),
    };
  }
  return { allowed: true, retryAfterSeconds: 0 };
}

async function recordFailedLogin(key: string): Promise<void> {
  const now = new Date();
  const existing = await RateLimitModel.findOne({ key });
  if (!existing || existing.resetAt <= now) {
    await RateLimitModel.findOneAndUpdate(
      { key },
      { count: 1, resetAt: new Date(now.getTime() + LOCK_WINDOW_MS) },
      { upsert: true },
    );
  } else {
    await RateLimitModel.updateOne({ key }, { $inc: { count: 1 } });
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }
        const email = parsed.data.email.toLowerCase().trim();
        const password = parsed.data.password;

        await connectDB();

        let clientIp = "unknown";
        try {
          const hdrs = await headers();
          clientIp =
            hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ||
            hdrs.get("x-real-ip") ||
            "local";
        } catch {
          clientIp = "local";
        }

        const rateKey = `login:${clientIp}:${email}`;
        const rateStatus = await checkAndIncrementRateLimit(rateKey);
        if (!rateStatus.allowed) {
          await ActivityLogModel.create({
            action: "auth.rate_limited",
            entityType: "admin",
            summary: `Rate-limited login attempt for ${email}`,
            actorEmail: email,
            ip: clientIp,
          });
          throw new Error("TOO_MANY_ATTEMPTS");
        }

        const admin = await AdminModel.findOne({ email });
        if (!admin) {
          await recordFailedLogin(rateKey);
          return null;
        }

        if (admin.lockedUntil && admin.lockedUntil > new Date()) {
          throw new Error("TOO_MANY_ATTEMPTS");
        }

        const valid = await bcrypt.compare(password, admin.passwordHash);
        if (!valid) {
          await recordFailedLogin(rateKey);
          const nextAttempts = (admin.failedLoginAttempts ?? 0) + 1;
          await AdminModel.updateOne(
            { _id: admin._id },
            {
              failedLoginAttempts: nextAttempts,
              lockedUntil:
                nextAttempts >= MAX_FAILED_ATTEMPTS
                  ? new Date(Date.now() + LOCK_WINDOW_MS)
                  : null,
            },
          );
          await ActivityLogModel.create({
            action: "auth.failed",
            entityType: "admin",
            entityId: String(admin._id),
            summary: `Failed login attempt for ${email}`,
            actorEmail: email,
            ip: clientIp,
          });
          return null;
        }

        await RateLimitModel.deleteOne({ key: rateKey });
        await AdminModel.updateOne(
          { _id: admin._id },
          {
            failedLoginAttempts: 0,
            lockedUntil: null,
            lastLoginAt: new Date(),
          },
        );
        await ActivityLogModel.create({
          action: "auth.login",
          entityType: "admin",
          entityId: String(admin._id),
          summary: `Admin signed in (${email})`,
          actorId: String(admin._id),
          actorEmail: email,
          ip: clientIp,
        });

        return {
          id: String(admin._id),
          email: admin.email,
          name: admin.name,
          tokenVersion: admin.tokenVersion,
        } as {
          id: string;
          email: string;
          name: string;
          tokenVersion: number;
        };
      },
    }),
  ],
});
