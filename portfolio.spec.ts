import { test, expect } from "@playwright/test";
for (const width of [1200, 390, 320]) {
  test("Portfolio at " + width, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width, height: width === 1200 ? 750 : 844 },
      hasTouch: width < 900,
      isMobile: width < 900,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: "/tmp/page" + width + ".jpg" });
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    await page.getByText("Get to know me").click();
    await page.locator(".badge").click();
    await expect(page.locator(".badge")).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    if (width < 900) await page.getByText("Menu", { exact: true }).tap();
    await page.locator("nav").getByText("Skills", { exact: true }).click();
    await page.getByRole("button", { name: "3D", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "TypeScript", exact: true }),
    ).toBeDisabled();
    await page
      .getByRole("button", { name: "Three.js", exact: true })
      .press("Enter");
    await expect(page.locator(".matrix h3")).toHaveText("Three.js");
    await page.getByText("Explore selected work").click();
    await page.waitForTimeout(500);
    await page.getByLabel("Show Project 02").click();
    await expect(page.locator("#work article h2")).toHaveText("Project 02");
    await page.locator("summary").click();
    await expect(page.locator("details")).toHaveAttribute("open", "");
    if (width === 1200) {
      await page.mouse.wheel(0, 620);
      await expect(page.locator("#work article h2")).toHaveText("Project 03");
      await page.screenshot({ path: "/tmp/work.jpg" });
    }
    await page.locator(".dock").getByText("Achievements").click();
    await expect(page.locator(".rail")).toBeInViewport();
    await page.locator(".dock").getByText("Contact").click();
    await expect(page.locator("#contact h2")).toBeInViewport();
    await page.getByText("Back to top").click();
    expect(errors).toEqual([]);
    await page.close();
  });
}
