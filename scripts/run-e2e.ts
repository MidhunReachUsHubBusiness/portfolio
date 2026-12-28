import fs from "node:fs";
import path from "node:path";
import { spawn, type ChildProcess } from "node:child_process";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { seedPortfolioDatabase } from "./seed";
import { createOrUpdateAdmin } from "../admin/scripts/create-admin";

const PORTFOLIO_PORT = 3000;
const ADMIN_PORT = 3001;
const E2E_EMAIL = "cms-owner@example.com";
const E2E_PASS = "SuperSecurePass!2026";
const REVAL_SECRET = "e2e-revalidation-secret-32-bytes-min";
const PREVIEW_SECRET = "e2e-preview-secret-32-bytes-minimum";
const AUTH_SECRET = "e2e-auth-secret-32-bytes-minimum-key";

const CHROMIUM_PATH =
  process.env.CHROMIUM ||
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

function runCmd(
  command: string,
  args: string[],
  env: Record<string, string>,
  cwd = process.cwd(),
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env: { ...process.env, ...env },
      stdio: ["ignore", "pipe", "pipe"],
      shell: false,
    });
    child.stdout?.on("data", (chunk) => process.stdout.write(chunk));
    child.stderr?.on("data", (chunk) => process.stderr.write(chunk));
    child.on("exit", (code) => {
      child.stdout?.destroy();
      child.stderr?.destroy();
      if (code === 0) resolve();
      else reject(new Error(`${command} ${args.join(" ")} exited with ${code}`));
    });
  });
}

function startServer(
  command: string,
  args: string[],
  cwd: string,
  env: Record<string, string>,
): ChildProcess {
  const child = spawn(command, args, {
    cwd,
    env: { ...process.env, ...env },
    stdio: ["ignore", "pipe", "pipe"],
    shell: false,
  });
  child.stdout?.on("data", (chunk) => process.stdout.write(chunk));
  child.stderr?.on("data", (chunk) => process.stderr.write(chunk));
  return child;
}

async function waitForHttp(url: string, timeoutMs = 45000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function killPid(pid: number | undefined) {
  if (!pid) return;
  if (process.platform === "win32") {
    await Promise.race([
      new Promise<void>((resolve) => {
        const killer = spawn("taskkill", ["/pid", String(pid), "/T", "/F"], {
          stdio: "ignore",
          shell: false,
        });
        killer.on("exit", () => resolve());
        killer.on("error", () => resolve());
      }),
      new Promise<void>((r) => setTimeout(r, 3000)),
    ]);
  } else {
    try {
      process.kill(pid, "SIGKILL");
    } catch {
      // ignore
    }
  }
}

async function killProcessTree(child: ChildProcess | null) {
  if (!child?.pid) return;
  child.stdout?.destroy();
  child.stderr?.destroy();
  try {
    child.kill("SIGKILL");
  } catch {
    // ignore
  }
  await killPid(child.pid);
}

async function main() {
  const dbDir = path.resolve(process.cwd(), ".mongodb-data/e2e");
  const uploadDir = path.resolve(process.cwd(), ".mongodb-data/e2e-uploads");
  fs.rmSync(dbDir, { recursive: true, force: true });
  fs.rmSync(uploadDir, { recursive: true, force: true });
  fs.mkdirSync(dbDir, { recursive: true });
  fs.mkdirSync(uploadDir, { recursive: true });
  try {
    fs.mkdirSync("/tmp", { recursive: true });
  } catch {
    // ignore if /tmp cannot be created
  }

  console.log("1. Starting isolated MongoDB (WiredTiger)...");
  const mongod = await MongoMemoryServer.create({
    instance: {
      dbPath: dbDir,
      storageEngine: "wiredTiger",
      port: 27019,
    },
  });
  const mongoUri = mongod.getUri("portfolio_cms_e2e");
  console.log("MongoDB ready at:", mongoUri);

  let portfolioProc: ChildProcess | null = null;
  let adminProc: ChildProcess | null = null;

  const sharedEnv: Record<string, string> = {
    NODE_ENV: "production",
    NEXT_TELEMETRY_DISABLED: "1",
    MONGODB_URI: mongoUri,
    MONGODB_READONLY_URI: mongoUri,
    AUTH_SECRET,
    AUTH_URL: `http://127.0.0.1:${ADMIN_PORT}`,
    AUTH_TRUST_HOST: "true",
    PORTFOLIO_URL: `http://127.0.0.1:${PORTFOLIO_PORT}`,
    NEXT_PUBLIC_PORTFOLIO_URL: `http://127.0.0.1:${PORTFOLIO_PORT}`,
    NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${PORTFOLIO_PORT}`,
    REVALIDATION_SECRET: REVAL_SECRET,
    PREVIEW_SECRET,
    ADMIN_ORIGIN: `http://127.0.0.1:${ADMIN_PORT}`,
    MEDIA_STORAGE_PROVIDER: "local",
    LOCAL_UPLOAD_DIR: uploadDir,
    CHROMIUM: CHROMIUM_PATH,
    E2E_ADMIN_EMAIL: E2E_EMAIL,
    E2E_ADMIN_PASS: E2E_PASS,
  };

  try {
    console.log("2. Seeding portfolio content & verifying idempotency...");
    const firstSeed = await seedPortfolioDatabase(mongoUri);
    console.log("First seed:", firstSeed);
    const secondSeed = await seedPortfolioDatabase(mongoUri);
    console.log("Second seed (must all be skipped):", secondSeed);
    for (const [k, v] of Object.entries(secondSeed)) {
      if (v !== "skipped") {
        throw new Error(`Seed idempotency failed for ${k}: got ${v}`);
      }
    }

    console.log("3. Creating admin owner account...");
    const adminRes = await createOrUpdateAdmin({
      email: E2E_EMAIL,
      name: "Midhun M",
      password: E2E_PASS,
      uri: mongoUri,
    });
    console.log("Admin setup:", adminRes);
    await mongoose.disconnect();

    console.log("4. Starting Public Portfolio (:3000) and Admin Panel (:3001)...");
    const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
    portfolioProc = startServer(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(PORTFOLIO_PORT)],
      process.cwd(),
      sharedEnv,
    );
    adminProc = startServer(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(ADMIN_PORT)],
      path.resolve(process.cwd(), "admin"),
      sharedEnv,
    );

    await Promise.all([
      waitForHttp(`http://127.0.0.1:${PORTFOLIO_PORT}/`),
      waitForHttp(`http://127.0.0.1:${ADMIN_PORT}/api/health`),
    ]);

    const pwCli = path.resolve(
      process.cwd(),
      "node_modules/@playwright/test/cli.js",
    );

    console.log("5. Running baseline portfolio regression tests...");
    await runCmd(
      process.execPath,
      [pwCli, "test", "portfolio.spec.ts", "review.spec.ts"],
      sharedEnv,
    );

    console.log("6. Running full CMS + MongoDB E2E integration tests...");
    await runCmd(
      process.execPath,
      [pwCli, "test", "-c", "playwright.cms.config.ts"],
      sharedEnv,
    );

    console.log("7. Verifying database persistence across server restart...");
    await killProcessTree(portfolioProc);
    await killProcessTree(adminProc);
    portfolioProc = startServer(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(PORTFOLIO_PORT)],
      process.cwd(),
      sharedEnv,
    );
    adminProc = startServer(
      process.execPath,
      [nextBin, "start", "-H", "127.0.0.1", "-p", String(ADMIN_PORT)],
      path.resolve(process.cwd(), "admin"),
      sharedEnv,
    );
    await Promise.all([
      waitForHttp(`http://127.0.0.1:${PORTFOLIO_PORT}/`),
      waitForHttp(`http://127.0.0.1:${ADMIN_PORT}/api/health`),
    ]);

    const postRestartRes = await fetch(`http://127.0.0.1:${PORTFOLIO_PORT}/`);
    const html = await postRestartRes.text();
    if (!html.includes("CODE → SHIP")) {
      throw new Error("Persisted workspace edit not found after restart!");
    }
    const aboutRes = await fetch(`http://127.0.0.1:${PORTFOLIO_PORT}/about`);
    const aboutHtml = await aboutRes.text();
    if (!aboutHtml.includes("MM–909")) {
      throw new Error("Persisted ID card edit not found after restart!");
    }
    console.log("Persistence across server restart verified!");
  } finally {
    await killProcessTree(portfolioProc);
    await killProcessTree(adminProc);
    await Promise.race([
      mongoose.disconnect().catch(() => { }),
      new Promise<void>((r) => setTimeout(r, 2000)),
    ]);
    const mongoPid = (
      mongod as unknown as {
        instanceInfo?: { instance?: { mongodProcess?: { pid?: number } } };
      }
    )?.instanceInfo?.instance?.mongodProcess?.pid;
    await Promise.race([
      mongod.stop({ doCleanup: false, force: true }).catch(() => { }),
      new Promise<void>((r) => setTimeout(r, 3000)),
    ]);
    await killPid(mongoPid);
    fs.rmSync(dbDir, { recursive: true, force: true });
    fs.rmSync(uploadDir, { recursive: true, force: true });
    fs.rmSync(path.resolve(process.cwd(), ".mongodb-data"), {
      recursive: true,
      force: true,
    });
    fs.rmSync(path.resolve(process.cwd(), "test-results"), {
      recursive: true,
      force: true,
    });
  }
}

main()
  .then(() => {
    console.log("E2E_SUITE_EXIT_0");
    process.exit(0);
  })
  .catch((err) => {
    console.error("E2E suite failed:", err);
    process.exit(1);
  });
