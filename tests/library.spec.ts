import { expect, test } from "@playwright/test";

test("tab selection supports mouse and keyboard changes", async ({ page }) => {
  await page.goto("/#build");
  const tabs = page.getByRole("tablist", { name: "Implementation" });
  await tabs.getByRole("tab", { name: "HTML", exact: true }).click();
  await expect(
    page.getByRole("tabpanel", { name: "HTML", exact: true }),
  ).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(
    tabs.getByRole("tab", { name: "Bar", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Home");
  await expect(
    page.getByRole("tabpanel", { name: "React", exact: true }),
  ).toBeVisible();
});

test("the bar opens its panel from the button and from the pointer", async ({
  page,
}) => {
  await page.goto("/");
  const bar = page.getByRole("navigation", { name: "Style guide" });
  const link = bar.getByRole("link", { name: "Components" });
  await expect(link).toBeHidden();
  await bar.getByRole("button", { name: "Menu" }).press("Enter");
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(link).toBeHidden();
  await expect(bar.getByRole("button", { name: "Menu" })).toBeFocused();
  // Only the button opens it, not the rest of the bar
  await page.mouse.move(0, 400);
  await bar.locator(".wordmark").hover();
  await page.waitForTimeout(300);
  await expect(link).toBeHidden();
  await bar.getByRole("button", { name: "Menu" }).hover();
  await expect(link).toBeVisible();
  // Once open, it stays while the pointer is elsewhere on the bar
  await bar.locator(".wordmark").hover();
  await page.waitForTimeout(300);
  await expect(link).toBeVisible();
  await link.click();
  await expect(link).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Components" }),
  ).toBeInViewport();
});

test("a squeezed bar narrows its links rather than wrapping them", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/#components");
  const bar = page.getByRole("navigation", { name: "Example site" });
  await bar.getByRole("button", { name: "Menu" }).click();
  const links = bar.locator(".holon-bar-panel").getByRole("link");
  await expect(links).toHaveCount(2);
  await expect(links.nth(1)).toBeVisible();
  // Measure the links once the panel has slid into place
  await bar
    .locator(".holon-bar-panel")
    .evaluate((panel) =>
      Promise.all(panel.getAnimations().map(({ finished }) => finished)),
    );
  const [first, second] = await Promise.all([
    links.nth(0).boundingBox(),
    links.nth(1).boundingBox(),
  ]);
  expect(first!.y).toBe(second!.y);
  expect(first!.width).toBeLessThan(140);
});

test("the page is paper with ink on it", async ({ page }) => {
  for (const [colorScheme, paper, ink] of [
    ["light", "rgb(228, 228, 228)", "rgb(81, 80, 78)"],
    ["dark", "rgb(15, 15, 15)", "rgb(228, 228, 228)"],
  ] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/");
    const root = page.locator("html");
    await expect(root).toHaveCSS("background-color", paper);
    await expect(root).toHaveCSS("color", ink);
  }
});

test("the appearance switch overrides the device and the choice lasts", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const toggle = page
    .getByRole("banner")
    .getByRole("switch", { name: "Dark mode" });
  await expect(toggle).not.toBeChecked();
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await page.reload();
  await expect(toggle).toBeChecked();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "dark");
  await toggle.click();
  await expect(page.locator("html")).toHaveCSS("color-scheme", "light");
});

test("copying code copies it as written", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#build");
  await page.getByRole("button", { name: "Copy code" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
    /^import "@holon-sh\/design\/styles\.css";\n.*<\/Card>$/s,
  );
});

for (const width of [1440, 390]) {
  test(`compositions and controls fit at ${width}px in both appearances`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    for (const mode of ["Light", "Dark"]) {
      await page.getByRole("radio", { name: mode, exact: true }).check();
      await expect(page.locator("html")).toHaveCSS(
        "color-scheme",
        mode.toLowerCase(),
      );
      expect(
        await page.evaluate(async () => {
          await document.fonts.ready;
          return document.documentElement.scrollWidth <= innerWidth;
        }),
      ).toBe(true);
    }
    await page
      .getByRole("button", { name: "Open dialog", exact: true })
      .click();
    const dialog = page.getByRole("dialog", { name: "Connection settings" });
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(dialog).not.toBeVisible();
  });
}

test("the menu button docks the collapsed sidebar at its chosen width", async ({
  page,
}) => {
  await page.goto("/");
  const divider = page.getByRole("separator", { name: "Navigation width" });
  await divider.press("ArrowRight");
  const chosen = await divider.getAttribute("aria-valuenow");
  await divider.press("Enter");
  const navigation = page.getByRole("navigation", {
    name: "Example console navigation",
  });
  await expect(navigation).toBeHidden();
  await expect(divider).toBeFocused();
  await page.getByRole("button", { name: "Show sidebar" }).click();
  await expect(navigation).toBeVisible();
  await expect(divider).toHaveAttribute("aria-valuenow", chosen!);
  await navigation.getByRole("button", { name: "Activity" }).click();
  await expect(navigation).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Activity", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Hide sidebar" }).click();
  await expect(navigation).toBeHidden();
  await expect(
    page.getByRole("button", { name: "Show sidebar" }),
  ).toBeFocused();
});

test("phone widths open the navigation from the menu button and keep the desktop sidebar docked", async ({
  page,
}) => {
  await page.goto("/");
  await page.setViewportSize({ width: 390, height: 844 });
  const navigation = page.getByRole("navigation", {
    name: "Example console navigation",
  });
  await expect(navigation).toBeHidden();
  await page.getByRole("button", { name: "Show sidebar" }).click();
  await expect(navigation).toBeInViewport({ ratio: 1 });
  await navigation.getByRole("button", { name: "Activity" }).click();
  await expect(navigation).toBeHidden();
  await expect(
    page.getByRole("heading", { name: "Activity", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Type", exact: true }).click();
  await expect(page.getByRole("menu", { name: "Type" })).toBeInViewport({
    ratio: 1,
  });
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 1440, height: 1000 });
  await expect(navigation).toBeVisible();
});

test("filter menus open past short page tabs and the search shortcut focuses search", async ({
  page,
}) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", {
    name: "Example console navigation",
  });
  await navigation.getByRole("button", { name: "Activity" }).click();
  await expect(page.getByRole("tab", { name: "Recent 4" })).toBeVisible();
  const search = page.getByRole("searchbox", { name: "Search activity" });
  await search.fill("nothing");
  await expect(page.getByRole("tab", { name: "Recent 0" })).toBeVisible();
  await page.getByRole("button", { name: "Type", exact: true }).click();
  await expect(
    page.getByRole("menuitemradio", { name: "Any type" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("menuitemradio", { name: "Connections" }).click();
  await expect(
    page.getByRole("button", { name: "Type: Connections" }),
  ).toBeVisible();
  await search.fill("");
  await expect(page.getByRole("tab", { name: "Recent 1" })).toBeVisible();
  await page.locator("body").click({ position: { x: 1, y: 1 } });
  await page.keyboard.press("ControlOrMeta+k");
  await expect(search).toBeFocused();
});
