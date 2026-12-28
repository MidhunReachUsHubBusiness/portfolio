import { test, expect } from "@playwright/test";

const PORTFOLIO_URL = "http://127.0.0.1:3000";
const ADMIN_URL = "http://127.0.0.1:3001";
const ADMIN_EMAIL = process.env.E2E_ADMIN_EMAIL || "cms-owner@example.com";
const ADMIN_PASS = process.env.E2E_ADMIN_PASS || "SuperSecurePass!2026";

async function loginAdmin(page: import("@playwright/test").Page) {
  await page.goto(`${ADMIN_URL}/login`, { waitUntil: "networkidle" });
  await page.getByPlaceholder("owner@yourdomain.com").fill(ADMIN_EMAIL);
  await page.getByPlaceholder("Enter your admin password").fill(ADMIN_PASS);
  await page.getByRole("button", { name: "Sign in to Admin" }).click();
  await expect(page).toHaveURL(`${ADMIN_URL}/`);
  await expect(page.getByText("Portfolio Overview")).toBeVisible();
}

const TINY_PNG = Buffer.from(
  "89504e470d0a1a0a0000000d4948445200000001000000010802000000907753de0000000c4944415408d763f8cfc000000301010018dd8db00000000049454e44ae426082",
  "hex",
);
const TINY_PDF = Buffer.from(
  "%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n",
);

test.describe("End-to-End MongoDB CMS & Public Portfolio Workflows", () => {
  test("1. Unauthorized access rejection, admin auth & logout", async ({
    request,
    page,
  }) => {
    const unauthOverview = await request.get(`${ADMIN_URL}/api/overview`);
    expect(unauthOverview.status()).toBe(401);

    const unauthWrite = await request.put(`${ADMIN_URL}/api/singleton/hero`, {
      data: { mode: "publish", data: {} },
    });
    expect(unauthWrite.status()).toBe(401);

    await page.goto(`${ADMIN_URL}/content/hero`);
    await expect(page).toHaveURL(/\/login/);

    await page.getByPlaceholder("owner@yourdomain.com").fill(ADMIN_EMAIL);
    await page.getByPlaceholder("Enter your admin password").fill("wrong-pass");
    await page.getByRole("button", { name: "Sign in to Admin" }).click();
    await expect(
      page.getByText("Invalid email or password"),
    ).toBeVisible();

    await loginAdmin(page);
    await expect(page.getByText("Total Projects")).toBeVisible();

    await page.getByRole("button", { name: "Logout" }).click();
    await expect(page).toHaveURL(/\/login/);
  });

  test("2. Hero draft isolation, protected preview, publish & revision restore", async ({
    page,
    browser,
  }) => {
    await loginAdmin(page);
    await page.goto(`${ADMIN_URL}/content/hero`, { waitUntil: "networkidle" });

    const line3Input = page
      .locator("label", { hasText: "Highlighted Line 3" })
      .locator("..")
      .locator("..")
      .locator("input");
    await line3Input.fill("ship.");

    const desc1 = page
      .locator("label", { hasText: "Primary Description" })
      .locator("..")
      .locator("..")
      .locator("textarea");
    await desc1.fill("Crafted end to end from MongoDB.");

    await page.getByRole("button", { name: "Save Draft" }).click();
    await expect(page.getByText("Draft saved to MongoDB")).toBeVisible();

    // Public portfolio must still display published "work."
    const publicPage = await browser.newPage();
    await publicPage.goto(`${PORTFOLIO_URL}/`, { waitUntil: "networkidle" });
    await expect(publicPage.locator(".hero h1 i")).toHaveText("work.");

    // Protected Draft Preview must show "ship."
    await page.goto(`${ADMIN_URL}/preview`, { waitUntil: "networkidle" });
    const frame = page.frameLocator('iframe[title="Draft portfolio preview"]');
    await expect(frame.locator(".hero h1 i")).toHaveText("ship.");

    // Publish and verify public portfolio updates immediately without rebuild
    await page.goto(`${ADMIN_URL}/content/hero`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Published to live portfolio")).toBeVisible();

    await publicPage.reload({ waitUntil: "networkidle" });
    await expect(publicPage.locator(".hero h1 i")).toHaveText("ship.");
    await expect(publicPage.locator(".hero .lead p").first()).toContainText(
      "Crafted end to end from MongoDB.",
    );

    // Restore initial revision via Revision History
    await page.getByRole("button", { name: "History" }).click();
    const revButtons = page.getByRole("button", { name: "Restore & Publish" });
    await expect(revButtons.first()).toBeVisible();
    await revButtons.last().click();
    await page
      .getByRole("dialog", { name: "Restore and publish version?" })
      .getByRole("button", { name: "Restore & Publish" })
      .click();
    await expect(
      page.getByText("Revision restored and published"),
    ).toBeVisible();

    await publicPage.reload({ waitUntil: "networkidle" });
    await expect(publicPage.locator(".hero h1 i")).toHaveText("work.");
    await publicPage.close();
  });

  test("3. Workspace, About, ID Card, Photo/Resume upload & Media protection", async ({
    page,
    browser,
  }) => {
    await loginAdmin(page);

    // Upload a real PNG in Media Library
    await page.goto(`${ADMIN_URL}/assets/media`, { waitUntil: "networkidle" });
    await page
      .locator('input[type="file"]')
      .first()
      .setInputFiles({
        name: "avatar-test.png",
        mimeType: "image/png",
        buffer: TINY_PNG,
      });
    await expect(page.getByText("avatar-test.png")).toBeVisible();

    // Upload Resume PDF and publish
    await page.goto(`${ADMIN_URL}/assets/resume`, { waitUntil: "networkidle" });
    await page
      .locator('input[type="file"]')
      .first()
      .setInputFiles({
        name: "midhun-resume.pdf",
        mimeType: "application/pdf",
        buffer: TINY_PDF,
      });
    await expect(page.getByText("midhun-resume.pdf")).toBeVisible();
    await page.getByRole("button", { name: "Publish Resume Changes" }).click();
    await expect(page.getByText("Published to live portfolio")).toBeVisible();

    const pub = await browser.newPage();
    await pub.goto(`${PORTFOLIO_URL}/about`, { waitUntil: "networkidle" });
    await expect(
      pub.locator("#about .outlets a", { hasText: "Résumé" }),
    ).toHaveAttribute("href", /\/uploads\/midhun-resume-/);

    // Update Developer Workspace badge text (static escaped text only) & publish
    await page.goto(`${ADMIN_URL}/content/workspace`, {
      waitUntil: "networkidle",
    });
    const badgeInput = page
      .locator("label", { hasText: "Floating Badge Text" })
      .locator("..")
      .locator("..")
      .locator("input");
    await badgeInput.fill("CODE → SHIP");
    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Published to live portfolio")).toBeVisible();

    await pub.goto(`${PORTFOLIO_URL}/`, { waitUntil: "networkidle" });
    await expect(pub.locator(".bench em")).toHaveText("CODE → SHIP");

    // Update About Quick Facts + ID card front & back
    await page.goto(`${ADMIN_URL}/content/about`, { waitUntil: "networkidle" });
    await page.getByRole("tab", { name: "Quick Facts" }).click();
    await page.getByRole("button", { name: "Add Fact" }).click();
    await page.getByPlaceholder("Label").last().fill("Database");
    await page.getByPlaceholder("Value").last().fill("MongoDB Atlas");

    await page.getByRole("tab", { name: "Interactive ID Card" }).click();
    const idNoInput = page
      .locator("label", { hasText: "Developer ID No." })
      .locator("..")
      .locator("..")
      .locator("input");
    await idNoInput.fill("MM–909");
    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Published to live portfolio")).toBeVisible();

    await pub.goto(`${PORTFOLIO_URL}/about`, { waitUntil: "networkidle" });
    await expect(pub.locator(".badge .meta")).toContainText("MM–909");
    await expect(pub.locator(".badge .face.reverse")).toContainText(
      "MongoDB Atlas",
    );

    // Verify Media protection blocks deleting resume PDF while published
    await page.goto(`${ADMIN_URL}/assets/media`, { waitUntil: "networkidle" });
    const resumeCard = page
      .locator("div")
      .filter({ hasText: "midhun-resume.pdf" })
      .filter({ has: page.locator('[title="Delete asset"]') })
      .last();
    await resumeCard.locator('[title="Delete asset"]').click();
    await expect(page.getByText("Protected from deletion")).toBeVisible();

    await pub.close();
  });

  test("4. Create, publish, open dynamic project slug & archive", async ({
    page,
    browser,
  }) => {
    await loginAdmin(page);
    await page.goto(`${ADMIN_URL}/content/projects/new`, {
      waitUntil: "networkidle",
    });

    await page
      .locator("label", { hasText: "Project Title" })
      .locator("..")
      .locator("..")
      .locator("input")
      .fill("Pulseboard");
    await page
      .locator("label", { hasText: "Short Description" })
      .locator("..")
      .locator("..")
      .locator("textarea")
      .fill("Live telemetry workbench published directly from MongoDB.");

    await page.getByRole("button", { name: "Save Draft" }).click();
    await expect(page.getByText("Project saved as draft")).toBeVisible();

    const pub = await browser.newPage();
    const draftRes = await pub.goto(`${PORTFOLIO_URL}/projects/pulseboard`);
    expect(draftRes?.status()).toBe(404);

    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Project published to live portfolio")).toBeVisible();

    const liveRes = await pub.goto(`${PORTFOLIO_URL}/projects/pulseboard`, {
      waitUntil: "networkidle",
    });
    expect(liveRes?.status()).toBe(200);
    await expect(pub.locator("#demo-title")).toHaveText("Pulseboard");

    // Archive Pulseboard -> disappears from public portfolio
    await page.goto(`${ADMIN_URL}/content/projects`, {
      waitUntil: "networkidle",
    });
    const pulseCard = page
      .locator("div")
      .filter({ hasText: "Pulseboard" })
      .filter({ has: page.locator('[title="Archive project"]') })
      .last();
    await pulseCard.locator('[title="Archive project"]').click();
    await expect(page.getByText('Archived "Pulseboard"')).toBeVisible();

    const archivedRes = await pub.goto(`${PORTFOLIO_URL}/projects/pulseboard`);
    expect(archivedRes?.status()).toBe(404);
    await pub.close();
  });

  test("5. Skills periodic geometry, Experience, Learning, Achievements, SEO, Section Visibility & Responsive", async ({
    page,
    browser,
  }) => {
    await loginAdmin(page);

    // Skills periodic table & safe category delete protection
    await page.goto(`${ADMIN_URL}/content/skills`, {
      waitUntil: "networkidle",
    });
    await expect(page.getByRole("button", { name: /TypeScript/ })).toBeVisible();
    await page.getByRole("button", { name: /Categories/ }).click();
    await page
      .locator('[class*="lucide-trash"]')
      .first()
      .locator("..")
      .click();
    await page.getByRole("button", { name: "Delete Category" }).click();
    await expect(page.getByText(/Cannot delete category/i)).toBeVisible();

    // Experience CRUD
    await page.goto(`${ADMIN_URL}/content/experience`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("button", { name: "Add Experience" }).click();
    await page
      .locator("label", { hasText: "Position / Role" })
      .locator("..")
      .locator("..")
      .locator("input")
      .fill("Full-Stack Engineer");
    await page
      .locator("label", { hasText: "Company Name" })
      .locator("..")
      .locator("..")
      .locator("input")
      .fill("Studio Labs");
    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Experience created and published")).toBeVisible();

    // Achievements
    await page.goto(`${ADMIN_URL}/content/achievements`, {
      waitUntil: "networkidle",
    });
    const valInput = page
      .locator("label", { hasText: "Numerical Value" })
      .locator("..")
      .locator("..")
      .locator("input");
    await valInput.fill("99");
    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Achievement published")).toBeVisible();

    const pub = await browser.newPage();
    await pub.goto(`${PORTFOLIO_URL}/achievements`, {
      waitUntil: "networkidle",
    });
    await expect(
      pub.locator("#achievements .rail article strong").first(),
    ).toHaveText("99");
    await pub.goto(`${PORTFOLIO_URL}/journey`, { waitUntil: "networkidle" });
    await expect(pub.locator("#journey")).toContainText("Full-Stack Engineer");

    // SEO update
    await page.goto(`${ADMIN_URL}/config/seo`, { waitUntil: "networkidle" });
    await page
      .locator("label", { hasText: "Website Title" })
      .locator("..")
      .locator("..")
      .locator("input")
      .fill("Midhun Studio");
    await page.getByRole("button", { name: /Update Published|Publish/ }).click();
    await expect(page.getByText("Published to live portfolio")).toBeVisible();

    await pub.goto(`${PORTFOLIO_URL}/`, { waitUntil: "networkidle" });
    await expect(pub).toHaveTitle(/Midhun Studio/);

    // Section Visibility Manager: hide Learning & restore
    await page.goto(`${ADMIN_URL}/config/settings`, {
      waitUntil: "networkidle",
    });
    await page.getByRole("switch", { name: "Learning" }).click();
    await Promise.all([
      page.waitForResponse(
        (r) =>
          r.url().includes("/api/singleton/siteSettings") &&
          r.request().method() === "PUT" &&
          r.status() === 200,
      ),
      page.getByRole("button", { name: /Update Published|Publish/ }).click(),
    ]);

    const hiddenRes = await pub.goto(`${PORTFOLIO_URL}/learning`);
    expect(hiddenRes?.status()).toBe(404);

    await page.getByRole("switch", { name: "Learning" }).click();
    await Promise.all([
      page.waitForResponse(
        (r) =>
          r.url().includes("/api/singleton/siteSettings") &&
          r.request().method() === "PUT" &&
          r.status() === 200,
      ),
      page.getByRole("button", { name: /Update Published|Publish/ }).click(),
    ]);
    const restoredRes = await pub.goto(`${PORTFOLIO_URL}/learning`, {
      waitUntil: "networkidle",
    });
    expect(restoredRes?.status()).toBe(200);

    // Responsive checks across 320, 390, 768, 1024, 1440, 1920
    for (const width of [320, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${ADMIN_URL}/`, { waitUntil: "networkidle" });
      const adminOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 2,
      );
      expect(adminOverflow).toBeTruthy();

      await pub.setViewportSize({ width, height: 900 });
      await pub.goto(`${PORTFOLIO_URL}/`, { waitUntil: "networkidle" });
      const pubOverflow = await pub.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth + 2,
      );
      expect(pubOverflow).toBeTruthy();
    }

    await pub.close();
  });
});
