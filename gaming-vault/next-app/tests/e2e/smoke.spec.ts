import { expect, test } from "@playwright/test";

test.describe("GameVault 2.0 Sprint 1 Smoke Suite", () => {
  test("renders foundation shell without runtime or console errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/GameVault 2\.0/i);
    await expect(
      page.getByRole("heading", { level: 1, name: /GameVault 2\.0 Foundation/i })
    ).toBeVisible();

    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();

    const expectedPillars = [
      "Next.js App Router & React 19",
      "INR-Normalized Catalog",
      "Supabase SSR & RLS Hardening",
      "Server-Only Payment & AI Boundaries",
    ];
    for (const pillar of expectedPillars) {
      await expect(
        page.getByRole("heading", { level: 2, name: pillar })
      ).toBeVisible();
    }

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("maintains responsive layout with no horizontal overflow", async ({
    page,
  }, testInfo) => {
    await page.goto("/");

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth;
    });
    expect(hasHorizontalOverflow).toBe(false);

    const primaryNav = page.getByRole("navigation", {
      name: "Primary navigation",
    });
    if (testInfo.project.name.includes("desktop")) {
      await expect(primaryNav).toBeVisible();
      await expect(primaryNav.getByRole("link", { name: "Store" })).toBeVisible();
      await expect(
        primaryNav.getByRole("link", { name: "Library" })
      ).toBeVisible();
      await expect(
        primaryNav.getByRole("link", { name: "Security" })
      ).toBeVisible();
    } else {
      await expect(primaryNav).toBeHidden();
    }
  });

  test("satisfies baseline accessibility and dark theme attributes", async ({
    page,
  }) => {
    await page.goto("/");

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveClass(/dark/);

    const h1Count = await page.getByRole("heading", { level: 1 }).count();
    expect(h1Count).toBe(1);

    const brandLink = page.getByRole("link", { name: /GameVault 2\.0/i });
    await expect(brandLink).toBeVisible();
    await brandLink.focus();
    await expect(brandLink).toBeFocused();
  });

  test("does not expose server-only secret identifiers in client HTML", async ({
    page,
  }) => {
    await page.goto("/");
    const content = await page.content();

    const forbiddenMarkers = [
      "SUPABASE_SERVICE_ROLE_KEY",
      "RAZORPAY_KEY_SECRET",
      "RAZORPAY_WEBHOOK_SECRET",
      "GEMINI_API_KEY",
    ];
    for (const marker of forbiddenMarkers) {
      expect(content).not.toContain(marker);
    }
  });
});
