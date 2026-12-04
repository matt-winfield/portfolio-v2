import { createHmac } from "node:crypto";

import { expect, test } from "@playwright/test";

import { articles } from "@/features/content/articles";

// Draft previews (features/preview). The mock CMS's drafts change the newest article's title
// (e2e/cms-mock). Preview reads the CMS whatever the cms-content flag, so this runs the same with
// the flag off and on.

/** The mock CMS (playwright.config.ts) */
const mockCms = "http://localhost:3101";
/** The e2e environments' PREVIEW_SECRET (wrangler.jsonc) */
const previewSecret = "e2e-preview-secret";
const article = articles[0];
const draftTitle = `${article.title} (draft)`;

/** A Preview link, signed the way the CMS signs them (cms/src/preview.ts) */
function previewLink(path: string, expires = Date.now() + 60_000): string {
  const signature = createHmac("sha256", previewSecret)
    .update(`link:${path}:${expires}`)
    .digest("base64url");
  return `/preview?${new URLSearchParams({ path, expires: String(expires), signature })}`;
}

test("a Preview link shows drafts until preview is exited", async ({ page }) => {
  const response = await page.goto(previewLink(`/blog/${article.slug}`));

  await expect(page).toHaveURL(`/blog/${article.slug}`);
  expect(response?.headers()["cache-control"]).toContain("no-store");
  const banner = page.getByRole("complementary", { name: "Draft preview" });
  await expect(banner).toBeVisible();
  await expect(page.getByRole("heading", { name: draftTitle })).toBeVisible();

  // Stays in preview on other pages
  await page.goto("/blog");
  await expect(page.getByText(draftTitle)).toBeVisible();

  await banner.getByRole("link", { name: "Exit preview" }).click();
  await expect(page).toHaveURL("/blog");
  await expect(banner).toBeHidden();
  await expect(page.getByText(article.title, { exact: true })).toBeVisible();
  await expect(page.getByText(draftTitle)).toBeHidden();
});

test("visitors never see drafts", async ({ page }) => {
  await page.goto(`/blog/${article.slug}`);

  await expect(page.getByRole("heading", { name: article.title, exact: true })).toBeVisible();
  await expect(page.getByRole("complementary", { name: "Draft preview" })).toBeHidden();
});

test("an expired or tampered Preview link is refused", async ({ page }) => {
  for (const link of [
    previewLink("/blog", Date.now() - 1000),
    previewLink("/blog").replace("path=%2Fblog", "path=%2Fabout"),
  ]) {
    const response = await page.goto(link);
    expect(response?.status()).toBe(403);
  }
  await page.goto("/blog");
  await expect(page.getByText(draftTitle)).toBeHidden();
});

test("Live Preview in the CMS refreshes the page after each save", async ({ page, baseURL }) => {
  const src = new URL(previewLink("/about"), baseURL).href;
  await page.goto(`${mockCms}/live-preview-host?${new URLSearchParams({ src })}`);

  // The page tells the CMS it's ready for save messages
  await page.waitForFunction(() => (window as { ready?: boolean }).ready === true);
  const frame = page.frameLocator("iframe");
  const qualification = frame.getByText(/\(draft \d+\)$/);
  const before = await qualification.textContent();

  // Marks the framed page, to check it refreshes its content without reloading
  const site = page.frames().find((candidate) => candidate.url().endsWith("/about"));
  await site?.evaluate(() => Object.assign(window, { notReloaded: true }));

  await page.request.post(`${mockCms}/e2e/save`);
  await page.evaluate(() => (window as unknown as { save: () => void }).save());

  await expect(qualification).not.toHaveText(before ?? "");
  expect(await site?.evaluate(() => "notReloaded" in window)).toBe(true);
});

test("Live Preview's own window refreshes after each save too", async ({ page, baseURL }) => {
  const src = new URL(previewLink("/about"), baseURL).href;
  const popupPromise = page.waitForEvent("popup");
  await page.goto(`${mockCms}/live-preview-host?${new URLSearchParams({ src, popup: "" })}`);
  const popup = await popupPromise;

  await page.waitForFunction(() => (window as { ready?: boolean }).ready === true);
  const qualification = popup.getByText(/\(draft \d+\)$/);
  const before = await qualification.textContent();

  await page.request.post(`${mockCms}/e2e/save`);
  await page.evaluate(() => (window as unknown as { save: () => void }).save());

  await expect(qualification).not.toHaveText(before ?? "");
});

test("preview pages can only be framed by the site and the CMS", async ({ page }) => {
  const response = await page.goto(previewLink("/about"));
  expect(response?.headers()["content-security-policy"]).toBe(`frame-ancestors 'self' ${mockCms}`);
});
