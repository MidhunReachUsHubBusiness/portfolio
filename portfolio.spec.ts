import os from "node:os";
import path from "node:path";
import { test, expect } from "@playwright/test";
for (const width of [1200, 390, 320]) {
  test("Portfolio at " + width, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width, height: width === 1200 ? 750 : 844 },
      hasTouch: width < 900,
      isMobile: width < 900,
      reducedMotion: width === 320 ? "reduce" : "no-preference",
    });
    test.setTimeout(60000);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    await page.screenshot({ path: path.join(os.tmpdir(), "page" + width + ".jpg") });
    expect(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
    ).toBeTruthy();
    const theme = page.getByRole("button", { name: /Theme/ });
    await theme.click();
    await expect(page.locator("main")).toHaveAttribute("data-theme", "dark");
    await theme.click();
    if (width !== 1200)
      expect(
        await page.evaluate(() =>
          window.dispatchEvent(
            new WheelEvent("wheel", { deltaY: 80, cancelable: true }),
          ),
        ),
      ).toBe(true);
    if (width === 320) {
      await expect(page.locator("body")).toHaveClass(/still/);
      await expect(page.locator(".water")).toHaveCount(0);
      await expect(page.locator(".panorama")).not.toHaveCSS(
        "position",
        "sticky",
      );
    }
    if (width === 1200 && (await page.getByText("Motion off").count()))
      await page.getByText("Motion off").click();
    await page.getByText("Get to know me").click();
    const badge = page.locator(".badge");
    await expect(badge).toBeInViewport();
    await expect(page.locator(".lanyard")).toHaveCSS("opacity", "1");
    const box = (await badge.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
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
    await page.locator(".elements [aria-pressed=true]").press("Escape");
    await expect(page.locator(".inspector h3")).toHaveCount(0);
    await page.getByText("Explore selected work").click();
    await expect
      .poll(async () =>
        Math.abs((await page.locator("#work").boundingBox())!.y),
      )
      .toBeLessThan(2);
    await page.getByLabel("Show Relay").click();
    await expect(page.locator("#work article h2")).toHaveText("Relay");
    await page.getByLabel("Open Relay preview").click();
    await expect(page.locator(".toolbar p").first()).toBeVisible();
    await page.getByLabel("Close preview").click();
    await expect(page.locator("dialog")).toHaveCount(0);
    if (width === 1200) {
      await page.mouse.wheel(0, 620);
      await expect(page.locator("#work article h2")).toHaveText("Forma");
      await page.screenshot({ path: path.join(os.tmpdir(), "work.jpg") });
    }
    await page.getByLabel("Show Loomline").click();
    await expect(page.locator("#work article h2")).toHaveText("Loomline");
    await page.locator(".dock").getByText("Achievements").click();
    await expect(page.locator(".rail")).toBeInViewport();
    await page.locator(".dock").getByText("Contact").click();
    await expect(page.locator("#contact h2")).toBeInViewport();
    await page.getByText("Back to top").click();
    expect(errors).toEqual([]);
    await page.close();
  });
}

test("Touch dragging preserves the badge face and vertical scrolling", async ({
  browser,
}) => {
  test.setTimeout(60000);
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "no-preference",
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Theme · Light" }).waitFor();
  await page.waitForLoadState("networkidle");
  if (await page.getByText("Motion off").count())
    await page.getByText("Motion off").click();
  await page.getByText("Get to know me").tap();
  const badge = page.locator(".badge");
  await expect(badge).toBeInViewport();
  await expect(page.locator(".lanyard")).toHaveCSS("opacity", "1");
  const session = await page.context().newCDPSession(page);
  async function swipe(dx: number, dy: number) {
    const box = (await badge.boundingBox())!;
    const x = box.x + box.width / 2,
      y = box.y + box.height / 2;
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 8; i++)
      await session.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }],
      });
    await session.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  await swipe(85, 0);
  await expect(badge).toHaveAttribute("aria-pressed", "false");
  const start = await page.evaluate(() => scrollY);
  await swipe(0, -130);
  await expect
    .poll(() => page.evaluate(() => scrollY))
    .toBeGreaterThan(start + 40);
  await page.close();
});
