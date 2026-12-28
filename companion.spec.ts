import { test, expect } from "@playwright/test";
test.setTimeout(120000);
for (const width of [390, 768, 1366]) {
  test("Fire companion and depth at " + width, async ({ browser }) => {
    const page = await browser.newPage({
      viewport: { width, height: 850 },
      hasTouch: width < 900,
      isMobile: width < 900,
      colorScheme: width === 768 ? "light" : "dark",
    });
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const requests: string[] = [];
    page.on("request", (r) => {
      if (r.method() !== "GET" || r.url().includes("private-test"))
        requests.push(r.url());
    });
    const response = await page.goto("/", { waitUntil: "networkidle" });
    expect(await response!.text()).toContain("runway");
    await expect(page.locator(".loadSignal")).toBeHidden();
    if (await page.getByText("Motion off").count())
      await page.getByText("Motion off").click();
    await page.evaluate(() =>
      document.getElementById("achievements")!.scrollIntoView(),
    );
    const card = page.locator(".rail article").first();
    await expect(card).toBeInViewport();
    if (width >= 900) {
      await expect(card).not.toHaveCSS("transform", "none");
      const transform = await card.evaluate(
        (el) => getComputedStyle(el).transform,
      );
      await page.mouse.wheel(0, 280);
      await expect
        .poll(() => card.evaluate((el) => getComputedStyle(el).transform))
        .not.toBe(transform);
      await page.mouse.wheel(0, -280);
      await expect
        .poll(() => card.evaluate((el) => Number(getComputedStyle(el).opacity)))
        .toBeGreaterThan(0.99);
    } else await expect(card).toHaveCSS("transform", "none");
    await page.locator('.dock [href="/contact"]').click();
    await expect(page.locator("form")).toBeInViewport();
    const actor = page.locator(".object");
    const submit = page.locator("form button");
    const inputs = page.locator("form input,form textarea");
    const status = page.locator("#form-status");
    for (const [i, field] of [
      "name",
      "email",
      "subject",
      "message",
    ].entries()) {
      await submit.click();
      await expect(actor).toHaveAttribute(
        "data-mood",
        ["sad", "angry", "puzzled", "puzzled"][i],
      );
      await expect(inputs.nth(i)).toBeFocused();
      await expect(inputs.nth(i)).toHaveAttribute("aria-invalid", "true");
      await expect(status).toContainText(field);
      if (i === 1) {
        await inputs.nth(i).fill("bad");
        await submit.click();
        await expect(actor).toHaveAttribute("data-mood", "angry");
      }
      await inputs
        .nth(i)
        .fill(i === 1 ? "private-test@example.com" : "private-test");
      await expect(actor).toHaveAttribute("data-mood", field);
    }
    await submit.click();
    await expect(actor).toHaveAttribute("data-mood", "happy");
    await expect(status).toContainText("doesn’t send");
    await expect(actor.locator("canvas")).toHaveCount(1);
    expect(requests).toEqual([]);
    expect(errors).toEqual([]);
    await page.close();
  });
}
test("Static fallback, preview cameo and 404", async ({ browser }) => {
  const page = await browser.newPage({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (...args: unknown[]) {
        return args[0] === "webgl2"
          ? null
          : Reflect.apply(original, this, args);
      },
    });
  });
  await page.goto("/", { waitUntil: "networkidle" });
  await expect(page.locator(".loadSignal")).toBeHidden();
  await page.locator(".launch").click();
  await expect(page.locator(".cameo")).toHaveCSS("opacity", "0");
  await page.keyboard.press("Escape");
  await page.locator("form button").click();
  await expect(page.locator(".object .emberIcon")).toBeVisible();
  await expect(page.locator(".object")).toHaveAttribute("data-mood", "sad");
  const response = await page.goto("/missing-fox");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: /Back to home/ }).click();
  await expect(page.locator(".lead")).toBeVisible();
  await page.close();
});
