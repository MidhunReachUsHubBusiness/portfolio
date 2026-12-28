import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { ActivityLogModel, AdminModel } from "../../packages/cms/src/models";

function loadEnvFiles() {
  const candidates = [
    path.resolve(process.cwd(), ".env"),
    path.resolve(process.cwd(), ".env.local"),
    path.resolve(process.cwd(), "admin/.env.local"),
    path.resolve(process.cwd(), "../.env.local"),
  ];
  for (const file of candidates) {
    if (!fs.existsSync(file)) continue;
    const raw = fs.readFileSync(file, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eq = trimmed.indexOf("=");
      if (eq <= 0) continue;
      const key = trimmed.slice(0, eq).trim();
      const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, "");
      if (!process.env[key]) {
        process.env[key] = val;
      }
    }
  }
}

function getArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx >= 0 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  return undefined;
}

export async function createOrUpdateAdmin(params: {
  email: string;
  name: string;
  password: string;
  reset?: boolean;
  uri?: string;
}) {
  const email = params.email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("A valid email address is required");
  }
  if (!params.password || params.password.length < 10) {
    throw new Error("Password must be at least 10 characters long");
  }

  const uri = params.uri || process.env.MONGODB_URI?.trim();
  if (!uri) {
    throw new Error("MONGODB_URI is required");
  }
  if (mongoose.connection.readyState !== 1) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  }

  const passwordHash = await bcrypt.hash(params.password, 12);
  const existing = await AdminModel.findOne({ email });
  if (existing) {
    if (!params.reset) {
      throw new Error(
        `Admin "${email}" already exists. Pass --reset to rotate password.`,
      );
    }
    existing.name = params.name.trim() || existing.name;
    existing.passwordHash = passwordHash;
    existing.passwordChangedAt = new Date();
    existing.tokenVersion = (existing.tokenVersion ?? 1) + 1;
    existing.failedLoginAttempts = 0;
    existing.lockedUntil = null;
    await existing.save();

    await ActivityLogModel.create({
      action: "admin.reset_cli",
      entityType: "admin",
      entityId: String(existing._id),
      summary: `Admin credentials rotated via setup script (${email})`,
      actorId: String(existing._id),
      actorEmail: email,
    });
    return { status: "updated", email };
  }

  const existingAny = await AdminModel.countDocuments();
  if (existingAny > 0 && !params.reset) {
    throw new Error(
      "An owner administrator already exists. Single-owner policy blocks adding extra accounts without --reset.",
    );
  }

  const created = await AdminModel.create({
    email,
    name: params.name.trim() || "Portfolio Owner",
    passwordHash,
    role: "owner",
    tokenVersion: 1,
  });

  await ActivityLogModel.create({
    action: "admin.created_cli",
    entityType: "admin",
    entityId: String(created._id),
    summary: `Initial administrator account created (${email})`,
    actorId: String(created._id),
    actorEmail: email,
  });
  return { status: "created", email };
}

async function main() {
  loadEnvFiles();
  let email = getArg("--email") || process.env.ADMIN_SEED_EMAIL || "";
  let name = getArg("--name") || process.env.ADMIN_SEED_NAME || "Midhun M";
  let password = getArg("--password") || process.env.ADMIN_SEED_PASSWORD || "";
  const reset = process.argv.includes("--reset");

  if (!email || !password) {
    const rl = readline.createInterface({ input, output });
    try {
      if (!email) {
        email = await rl.question("Admin Email: ");
      }
      if (!name) {
        name = (await rl.question("Admin Display Name (Midhun M): ")) || "Midhun M";
      }
      if (!password) {
        password = await rl.question(
          "Admin Password (min 10 chars, input visible in terminal): ",
        );
      }
    } finally {
      rl.close();
    }
  }

  const res = await createOrUpdateAdmin({
    email,
    name,
    password,
    reset,
  });
  console.log(`Admin account ${res.status}: ${res.email}`);
  await mongoose.disconnect();
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1] &&
  path.resolve(process.argv[1]).endsWith("create-admin.ts");

if (isDirectRun) {
  main()
    .then(() => process.exit(0))
    .catch(async (err) => {
      console.error("Admin setup failed:", err instanceof Error ? err.message : err);
      await mongoose.disconnect().catch(() => { });
      process.exit(1);
    });
}
