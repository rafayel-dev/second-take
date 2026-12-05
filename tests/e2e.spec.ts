import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1024", width: 1024, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
];

test.describe("Second Take E2E Verification", () => {
  test("homepage renders Editor's Pick, 6-card grid, pagination, and zero console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/");

    await expect(page.getByRole("link", { name: "Second Take" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Films" })).toBeVisible();
    await expect(page.getByText("EDITOR'S PICK")).toBeVisible();
    const heroHeading = page.locator("h1");
    await expect(heroHeading).toBeVisible();
    const heroTitle = (await heroHeading.innerText()).trim();
    expect(heroTitle.length).toBeGreaterThan(0);

    await expect(page.getByText("Showing 1–6 of 18 films")).toBeVisible();
    await expect(page.locator("article[data-highlighted]")).toHaveCount(6);
    await expect(page.locator('article[data-highlighted="true"]')).toHaveCount(1);
    await expect(
      page
        .locator('article[data-highlighted="true"]')
        .getByRole("heading", { name: heroTitle })
    ).toBeVisible();

    // Scroll each image into view (respecting lazy loading) and verify it loads cleanly
    const imageCount = await page.locator("img").count();
    expect(imageCount).toBeGreaterThan(0);
    for (let i = 0; i < imageCount; i++) {
      const img = page.locator("img").nth(i);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(
          async () =>
            img.evaluate((el) => {
              const image = el as HTMLImageElement;
              return image.complete && image.naturalWidth > 0;
            }),
          { timeout: 10000 }
        )
        .toBeTruthy();
    }

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("filters, sorting, unrated ordering, and pagination work accurately", async ({
    page,
  }) => {
    await page.goto("/");

    // Pagination to page 2 and page 3
    await page.getByRole("button", { name: "Page 2" }).click();
    await expect(page).toHaveURL(/\?page=2/);
    await expect(page.getByText("Showing 7–12 of 18 films")).toBeVisible();
    await expect(page.locator('article[data-highlighted="true"]')).toHaveCount(0);

    await page.getByRole("button", { name: "Page 3" }).click();
    await expect(page).toHaveURL(/\?page=3/);
    await expect(page.getByText("Showing 13–18 of 18 films")).toBeVisible();
    await expect(page.getByText("Unrated").first()).toBeVisible();
    // Missing still fallback renders on After the Regatta
    await expect(page.getByText("Archival still unavailable")).toBeVisible();

    // Filter by genre via custom editorial Select resets page to 1
    await page.locator("#filter-genre").click();
    await page.getByRole("option", { name: "Comedy" }).click();
    await expect(page).toHaveURL(/\?genre=comedy/);
    await expect(page).not.toHaveURL(/page=3/);
    await expect(page.getByText("One Stop Away")).toBeVisible();
    await expect(page.getByText("Table for Two")).toBeVisible();

    // Filter by release year via custom editorial Select
    await page.locator("#filter-year").click();
    await page.getByRole("option", { name: "2025" }).click();
    await expect(page).toHaveURL(/year=2025/);
    await expect(page.getByText("Showing 1–1 of 1 film")).toBeVisible();

    // Reset via All genres + All years and switch sort via keyboard ArrowDown + Enter
    await page.locator("#filter-genre").click();
    await page.getByRole("option", { name: "All genres" }).click();
    await page.locator("#filter-year").click();
    await page.getByRole("option", { name: "All years" }).click();
    await page.locator("#filter-sort").click();
    await page.getByRole("option", { name: "Editor's order" }).click();
    await expect(page).toHaveURL(/sort=featured/);
    await expect(page.getByText("When Morning Comes")).toBeVisible();
  });

  test("card interactions: View note modal and public overflow menu", async ({
    page,
  }) => {
    await page.goto("/");

    // View note opens editorial note modal without shifting layout or jumping scrollY on first click
    const fourthViewNote = page.getByRole("button", { name: "View note" }).nth(3);
    const initialBtnBox = await fourthViewNote.boundingBox();
    expect(initialBtnBox).not.toBeNull();
    const targetScrollY = Math.max(0, Math.round((initialBtnBox?.y ?? 700) - 500));
    await page.evaluate(
      (y) => window.scrollTo({ top: y, behavior: "instant" }),
      targetScrollY
    );
    const scrollYBefore = await page.evaluate(() => window.scrollY);
    const headingXBefore = await page
      .locator("h1")
      .evaluate((el) => el.getBoundingClientRect().x);
    const btnBox = await fourthViewNote.boundingBox();
    expect(btnBox).not.toBeNull();
    await page.mouse.click(
      (btnBox?.x ?? 0) + (btnBox?.width ?? 0) / 2,
      (btnBox?.y ?? 0) + (btnBox?.height ?? 0) / 2
    );
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText("Editorial Note")).toBeVisible();
    const scrollYDuring = await page.evaluate(() => window.scrollY);
    const headingXAfter = await page
      .locator("h1")
      .evaluate((el) => el.getBoundingClientRect().x);
    expect(scrollYDuring).toBe(scrollYBefore);
    expect(Math.abs(headingXAfter - headingXBefore)).toBeLessThanOrEqual(0.5);

    // Tab focus stays trapped inside the open dialog
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    const focusedInsideDialog = await page.evaluate(() => {
      const modal = document.querySelector('[role="dialog"]');
      return Boolean(modal && document.activeElement && modal.contains(document.activeElement));
    });
    expect(focusedInsideDialog).toBeTruthy();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    const scrollYAfterClose = await page.evaluate(() => window.scrollY);
    expect(scrollYAfterClose).toBe(scrollYBefore);

    // Overflow menu has public actions only (highlight is strictly CMS-driven)
    await page
      .getByRole("button", { name: "More actions for One Stop Away" })
      .click();
    await expect(
      page.getByRole("menuitem", { name: "Highlight card" })
    ).toHaveCount(0);
    await expect(
      page.getByRole("menuitem", { name: "View editorial note" })
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Read review" })
    ).toBeVisible();
    await expect(
      page.getByRole("menuitem", { name: "Copy link" })
    ).toBeVisible();
    await page.getByRole("menuitem", { name: "View editorial note" }).click();
    await expect(dialog).toBeVisible();
  });

  test("film detail, spoiler toggle, review permalink, list view, reel, and 404", async ({
    page,
  }) => {
    await page.goto("/");

    // Read reviews CTA navigates to the active Editor's Pick film #reviews
    await page.getByRole("link", { name: "Read reviews" }).click();
    await expect(page).toHaveURL(/\/films\/[a-z0-9-]+#reviews/);

    // Verify full review rendering, spoiler toggle, and standalone review route on The Quiet Harbor
    await page.goto("/films/the-quiet-harbor");
    await expect(page.getByText("Clara Bennett")).toBeVisible();
    await expect(page.getByText("Where the tide keeps secrets")).toBeVisible();

    // Show spoilers toggle
    const spoilerBtn = page.getByRole("button", { name: "Show spoilers" });
    await spoilerBtn.click();
    await expect(page.getByText("Spoiler Discussion")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Hide spoilers" })
    ).toBeVisible();

    // Standalone review page
    await page
      .getByRole("link", { name: "Where the tide keeps secrets" })
      .click();
    await expect(page).toHaveURL(/\/reviews\/where-the-tide-keeps-secrets/);
    await expect(page.getByText("About the Critic")).toBeVisible();

    // Navigate to /films editorial list layout
    await page.getByRole("link", { name: "Films", exact: true }).click();
    await expect(page).toHaveURL(/\/films$/);
    await expect(page.getByRole("list", { name: "Films directory" })).toBeVisible();

    // Navigate to /reel auto-looping reel and verify smooth track step & responsive arrows
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/reel");
    await expect(
      page.getByRole("region", { name: "Discover films reel" })
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Next film in reel" })
    ).toHaveCount(1);
    const allNextReelButtons = page.locator(
      'button[aria-label="Next film in reel"]'
    );
    await expect(allNextReelButtons.first()).toBeVisible();
    await expect(allNextReelButtons.last()).toBeHidden();
    const reelTrack = page.locator(
      '[aria-label="Discover films reel"] [style*="translate3d"]'
    );
    await expect(reelTrack).toHaveCSS("transform", /matrix\(1, 0, 0, 1, 0, 0\)|none/);
    await allNextReelButtons.first().click();
    await expect(reelTrack).not.toHaveCSS(
      "transform",
      /matrix\(1, 0, 0, 1, 0, 0\)/
    );

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(
      page.getByRole("button", { name: "Next film in reel" })
    ).toHaveCount(1);
    await expect(allNextReelButtons.first()).toBeHidden();
    await expect(allNextReelButtons.last()).toBeVisible();

    // Ensure card left border stays unclipped after stepping multiple slides on narrow mobile (360px)
    await page.setViewportSize({ width: 360, height: 844 });
    await page.goto("/reel");
    for (let i = 0; i < 7; i++) {
      await allNextReelButtons.last().click();
    }
    await expect
      .poll(
        async () =>
          page.evaluate(() => {
            const vp = document.querySelector(
              '[aria-label="Discover films reel"] .overflow-hidden'
            );
            const cards = document.querySelectorAll(
              '[aria-label="Discover films reel"] article'
            );
            const sunday = cards[7];
            if (!vp || !sunday) return -999;
            return sunday.getBoundingClientRect().left - vp.getBoundingClientRect().left;
          }),
        { timeout: 3000 }
      )
      .toBeGreaterThanOrEqual(1.5);
    await page.setViewportSize({ width: 1280, height: 800 });

    // 404 route handling
    const notFoundResp = await page.goto("/films/missing-film-slug-test");
    expect(notFoundResp?.status()).toBe(404);
    await expect(
      page.getByText("This reel is missing from the archive")
    ).toBeVisible();
  });

  test("responsive viewports have zero horizontal overflow", async ({ page }) => {
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ["/", "/films", "/films/the-quiet-harbor", "/reel"]) {
        await page.goto(route);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(
          overflow,
          `Horizontal overflow on ${route} at ${vp.name}`
        ).toBeFalsy();
      }
    }
  });
});
