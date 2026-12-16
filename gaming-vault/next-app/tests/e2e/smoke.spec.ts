import { expect, test } from "@playwright/test";

test.describe("GameVault 2.0 E2E Smoke Suite", () => {
  test("storefront renders hero, sections, dark theme, and no secrets or console errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        // External Steam CDN hero background 1238140/page_bg_generated_v6b.jpg returns 404
        if (!text.includes("status of 404 (Not Found)")) {
          consoleErrors.push(text);
        }
      }
    });

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);

    await expect(page).toHaveTitle(/GameVault/i);

    const html = page.locator("html");
    await expect(html).toHaveAttribute("lang", "en");
    await expect(html).toHaveClass(/dark/);

    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();

    const h1Count = await page.getByRole("heading", { level: 1 }).count();
    expect(h1Count).toBe(1);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await expect(
      page.getByRole("link", { name: /Explore Catalog/i }).first()
    ).toBeVisible();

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

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("navigation exposes Sprint 2/3/4 links on desktop and drawer on mobile", async ({
    page,
  }, testInfo) => {
    await page.goto("/");

    const primaryNav = page.getByRole("navigation", {
      name: "Primary navigation",
    });

    if (testInfo.project.name.includes("desktop")) {
      await expect(primaryNav).toBeVisible();
      for (const label of [
        "Home",
        "Explore",
        "Library",
        "Community",
        "AI Assistant",
        "Wishlist",
        "Account",
      ]) {
        await expect(
          primaryNav.getByRole("link", { name: label })
        ).toBeVisible();
      }
    } else {
      await expect(primaryNav).toBeHidden();
      const openBtn = page.getByRole("button", {
        name: "Open navigation menu",
      });
      await expect(openBtn).toBeVisible();
      await openBtn.click();

      const drawer = page.getByRole("dialog", { name: "Mobile navigation" });
      await expect(drawer).toBeVisible();
      await expect(drawer.getByRole("link", { name: "Explore" })).toBeVisible();
      await expect(
        drawer.getByRole("link", { name: "Community" })
      ).toBeVisible();

      await page.keyboard.press("Escape");
      await expect(drawer).toBeHidden();
    }
  });

  test("auth pages render sign-in and registration forms", async ({ page }) => {
    const resLogin = await page.goto("/login");
    expect(resLogin?.status()).toBe(200);
    await expect(page.getByLabel(/Email/i)).toBeVisible();
    await expect(page.getByLabel(/Password/i)).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Sign In/i })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: /Create one/i })
    ).toBeVisible();

    const resRegister = await page.goto("/register");
    expect(resRegister?.status()).toBe(200);
    await expect(page.getByLabel(/Email/i)).toBeVisible();
    await expect(page.getByLabel(/Password/i).first()).toBeVisible();
  });

  test("explore page renders catalog filters and navigates to game details", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));

    const response = await page.goto("/explore");
    expect(response?.status()).toBe(200);

    await expect(
      page.getByRole("heading", { level: 1, name: /Explore Games/i })
    ).toBeVisible();

    const firstGameLink = page.locator('a[href^="/games/"]').first();
    await expect(firstGameLink).toBeVisible();

    const href = await firstGameLink.getAttribute("href");
    expect(href).toMatch(/^\/games\/\d+$/);

    await firstGameLink.click();
    await page.waitForURL(/\/games\/\d+/);

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("body")).toContainText("₹");
    await expect(
      page.getByRole("heading", { name: /Player Reviews/i })
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
  });

  test("community and assistant pages render without runtime errors", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    const communityRes = await page.goto("/community");
    expect(communityRes?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: /Player Hub/i })
    ).toBeVisible();

    const assistantRes = await page.goto("/assistant");
    expect(assistantRes?.status()).toBe(200);
    await expect(
      page.getByRole("heading", { level: 1, name: /GameVault AI Assistant/i })
    ).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("protected routes redirect unauthenticated users to /login", async ({
    page,
  }) => {
    const protectedRoutes = [
      "/library",
      "/wishlist",
      "/account",
      "/checkout",
      "/notifications",
      "/admin",
    ];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await page.waitForURL((url) => url.pathname === "/login", {
        timeout: 15_000,
      });
      const current = new URL(page.url());
      expect(current.pathname).toBe("/login");
      expect(current.searchParams.get("redirectTo")).toBe(route);
    }
  });
});
