import { createHmac } from "node:crypto";

import { expect, test } from "@playwright/test";

import { articles } from "@/features/content/articles";

// Draft previews (features/preview). The mock CMS's drafts change the newest article's title
// (e2e/cms-mock). Preview reads the CMS whatever the cms-content flag, so this runs the same with
// the flag off and on.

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
