import { test, expect } from "@playwright/test";
import { pages, sectionId, type Route } from "./app/routes";
test.setTimeout(100000);
test("Server routes and no-script navigation", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  for (const slug of Object.keys(pages) as Route[]) {
    const response = await page.goto("/" + slug);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(pages[slug][0] + " | Midhun M");
    await expect(page.locator("meta[name=description]")).toHaveAttribute(
      "content",
      pages[slug][1],
    );
    await expect(page.locator("#" + sectionId(slug))).toBeInViewport();
  }
  await page.locator(".fallbackNav a[href='/projects']").click();
  await expect(page.locator("#work")).toBeInViewport();
  await page.close();
});
test("Direct entry, refresh, Lenis, history and live frames", async ({
  page,
}) => {
  await page.goto("/skills", { waitUntil: "networkidle" });
  const at = async (id: string) =>
    expect
      .poll(async () =>
        Math.abs((await page.locator("#" + id).boundingBox())!.y),
      )
      .toBeLessThan(3);
  await at("skills");
  await page.reload({ waitUntil: "networkidle" });
  await at("skills");
  if (await page.getByText("Motion off").count())
    await page.getByText("Motion off").click();
  await expect(page.locator("html")).toHaveClass(/lenis/);
  const scene = await page.locator("#work").elementHandle();
  await page.locator('.dock [href="/projects"]').click();
  await expect(page).toHaveURL(/projects$/);
  await at("work");
  expect(await scene!.evaluate((el) => el.isConnected)).toBe(true);
  await page.goBack();
  await at("skills");
  await page.goForward();
  await at("work");
  for (const [name, slug] of [
    ["Flux", "analytics"],
    ["Relay", "dispatch"],
    ["Forma", "shop"],
    ["Loomline", "flow"],
  ]) {
    await page.getByLabel("Show " + name).click();
    const trigger = page.getByLabel("Open " + name + " preview");
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    const y = await page.evaluate(() => scrollY);
    const frame = page.frameLocator("iframe");
    await expect(frame.locator("h1")).toBeVisible();
    const bounds = (await page.locator("iframe").boundingBox())!;
    await page.mouse.move(bounds.x + 60, bounds.y + 50);
    await page.mouse.wheel(0, 390);
    await expect
      .poll(() => frame.locator("html").evaluate((el) => el.scrollTop))
      .toBeGreaterThan(20);
    expect(await page.evaluate(() => scrollY)).toBe(y);
    if (name === "Flux") {
      const popup = page.waitForEvent("popup");
      await page.getByText("Full local demo", { exact: false }).click();
      const newTab = await popup;
      await expect(newTab).toHaveURL(new RegExp(slug + ".html$"));
      await newTab.close();
      await page.goBack();
    } else if (name === "Relay") {
      await frame.locator("button").first().press("Escape");
    } else await page.getByText("← Back").click();
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
    expect(await page.evaluate(() => scrollY)).toBe(y);
  }
});
for (const dark of [true, false]) {
  test("Reversible motion, badge and form " + dark, async ({ page }) => {
    await page.goto("/?theme=" + (dark ? "dark" : "light"), {
      waitUntil: "networkidle",
    });
    if (await page.getByText("Motion off").count())
      await page.getByText("Motion off").click();
    const move = async (selector: string, fraction = 0) => {
      await page
        .locator(selector)
        .first()
        .evaluate(
          (el, f) =>
            window.scrollTo(
              0,
              el.getBoundingClientRect().top + scrollY + f * innerHeight,
            ),
          fraction,
        );
      await page.waitForTimeout(160);
    };
    const badge = page.locator(".lanyard");
    for (const from of ["#skills", "#top"]) {
      await move(from);
      await move("#about");
      await expect(badge).not.toHaveCSS("translate", "none");
      await expect(badge).toHaveCSS("translate", "none");
      await page.locator(".badge").press("Enter");
    }
    for (const [target, child, offset] of [
      [".event", ".event article", -0.86],
      ["#achievements", ".rail article", 0.5],
    ] as const) {
      await move(target);
      const first = page.locator(child).first();
      await expect(first).toHaveCSS("opacity", "1");
      await move(target, offset);
      await expect
        .poll(() =>
          first.evaluate((el) => parseFloat(getComputedStyle(el).opacity)),
        )
        .toBeLessThan(0.85);
      await move(target);
      await expect(first).toHaveCSS("opacity", "1");
    }
    await move("#contact");
    const art = page.locator(".object");
    await art.hover({ position: { x: 55, y: 70 } });
    await expect(art).not.toHaveCSS("transform", "none");
    const submit = page.locator("form button");
    await submit.click();
    await expect(page.locator("input:invalid")).toHaveCount(3);
    await page.getByPlaceholder("Your name").fill("Sample");
    await page.getByPlaceholder("you@example.com").fill("sample@example.com");
    await page.locator("input").last().fill("Draft");
    await page.locator("textarea").fill("Local test");
    await submit.click();
    await expect(page.locator("output")).toContainText("doesn’t send");
  });
}
for (const width of [320, 390, 768, 1024, 1440]) {
  test(
    "Responsive preview, orientation & modes " + width,
    async ({ browser }) => {
      const touch = width <= 768;
      const page = await browser.newPage({
        hasTouch: touch,
        isMobile: touch,
        viewport: { width, height: width === 768 ? 1024 : 844 },
        reducedMotion: width === 320 ? "reduce" : "no-preference",
      });
      await page.goto("/", { waitUntil: "networkidle" });
      for (const mode of ["light", "dark"]) {
        if (mode === "dark") await page.locator(".mode").click();
        await expect(page.locator("main")).toHaveAttribute("data-theme", mode);
        for (const id of [
          "top",
          "skills",
          "work",
          "journey",
          "achievements",
          "contact",
        ]) {
          await page.evaluate(
            (id) => document.getElementById(id)!.scrollIntoView(),
            id,
          );
          expect(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
          ).toBeTruthy();
        }
        if (touch && width !== 320) {
          const box = (await page.locator(".object").boundingBox())!;
          await page.touchscreen.tap(box.x + 30, box.y + 45);
          await expect(page.locator(".object")).toHaveAttribute(
            "style",
            /rotate/,
          );
        }
        await page.evaluate(() =>
          document.querySelector("#work")!.scrollIntoView(),
        );
        await page.locator(".launch").click();
        await expect(page.frameLocator("iframe").locator("h1")).toBeVisible();
        await expect(page.locator(".toolbar a")).toBeInViewport();
        await page.keyboard.press("Escape");
        await expect(page.locator("dialog")).toHaveCount(0);
        await page.evaluate(() => scrollTo(0, 0));
      }
      await page.setViewportSize({ width: 844, height: width });
      await page.waitForTimeout(300);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      ).toBeTruthy();
      await page.reload({ waitUntil: "networkidle" });
      await expect(page.locator("main")).toHaveAttribute("data-theme", "dark");
      await page.close();
    },
  );
}
