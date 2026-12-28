import { test, expect } from "@playwright/test";
test("Work refracts the ribbon and restores ordinary ink outside it", async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.goto("/projects", { waitUntil: "networkidle" });
  if (await page.getByText("Motion off").count())
    await page.getByText("Motion off").click();
  const water = page.locator(".water");
  const canvas = page.locator(".ribbon canvas");
  const value = () =>
    canvas.evaluate((el: HTMLCanvasElement) => {
      const ctx = el.getContext("2d")!;
      const pixels = ctx.getImageData(0, 0, el.width, el.height).data;
      let sum = 0;
      for (let i = 0; i < pixels.length; i += 28) sum += pixels[i];
      return sum;
    });
  const before = await value();
  const box = (await canvas.boundingBox())!;
  const y = box.y + box.height * 0.47;
  await page.mouse.move(355, y);
  await page.mouse.move(830, y + 28, { steps: 24 });
  await expect(water).toHaveAttribute("data-effect", "water");
  await expect.poll(value).not.toBe(before);
  await expect.poll(value, { timeout: 10000 }).toBe(before);
  await page.locator(".launch").click();
  await expect(page.locator("dialog")).toBeVisible();
  await page.mouse.move(240, 320, { steps: 5 });
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toHaveCount(0);
  await page.locator("#skills").evaluate((el) => el.scrollIntoView());
  await page.mouse.move(530, 305, { steps: 4 });
  await expect(water).toHaveAttribute("data-effect", "ink");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(water).toHaveCount(0);
});
