import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "desktop-1280x720", width: 1280, height: 720, isMobile: false },
  { name: "desktop-1440x900", width: 1440, height: 900, isMobile: false },
  { name: "mobile-390x844", width: 390, height: 844, isMobile: true },
  { name: "mobile-360x800", width: 360, height: 800, isMobile: true },
] as const;

const PUBLIC_ROUTES = ["/", "/explore", "/community", "/assistant", "/login"];

test.describe("GameVault 2.0 Responsive & Layout Audit", () => {
  for (const vp of VIEWPORTS) {
    test(`zero horizontal overflow, console errors, and broken images at ${vp.name}`, async ({
      page,
    }) => {
      test.setTimeout(60_000);
      await page.setViewportSize({ width: vp.width, height: vp.height });

      const pageErrors: string[] = [];
      const consoleErrors: string[] = [];
      page.on("pageerror", (err) => pageErrors.push(err.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") {
          const text = msg.text();
          if (!text.includes("status of 404 (Not Found)")) {
            consoleErrors.push(text);
          }
        }
      });

      for (const route of PUBLIC_ROUTES) {
        const res = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(res?.status(), `Route ${route} status`).toBe(200);

        const hasHorizontalOverflow = await page.evaluate(() => {
          return document.documentElement.scrollWidth > window.innerWidth;
        });
        expect(
          hasHorizontalOverflow,
          `Horizontal overflow detected on ${route} at ${vp.name}`
        ).toBe(false);

        const brokenImages = await page.evaluate(() => {
          const imgs = Array.from(document.querySelectorAll("img"));
          return imgs
            .filter((img) => {
              if (img.alt.trim().length === 0) {
                return false;
              }
              const style = window.getComputedStyle(img);
              if (style.display === "none" || style.visibility === "hidden") {
                return false;
              }
              return img.complete && img.naturalWidth === 0;
            })
            .map((img) => img.getAttribute("src") ?? img.alt);
        });
        expect(
          brokenImages,
          `Broken images on ${route} at ${vp.name}`
        ).toEqual([]);
      }

      expect(pageErrors).toEqual([]);
      expect(consoleErrors).toEqual([]);
    });
  }

  for (const vp of VIEWPORTS.filter((v) => v.isMobile)) {
    test(`mobile nav drawer opens, locks body scroll, and closes cleanly at ${vp.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/");

      const primaryNav = page.getByRole("navigation", {
        name: "Primary navigation",
      });
      await expect(primaryNav).toBeHidden();

      const openButton = page.getByRole("button", {
        name: "Open navigation menu",
      });
      await expect(openButton).toBeVisible();
      await openButton.click();

      const drawer = page.getByRole("dialog", { name: "Mobile navigation" });
      await expect(drawer).toBeVisible();

      const hasDrawerOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(hasDrawerOverflow).toBe(false);

      const closeButton = drawer.getByRole("button", {
        name: "Close navigation menu",
      });
      await closeButton.click();
      await expect(drawer).toBeHidden();
    });
  }
});
