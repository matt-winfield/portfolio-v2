import { test, expect } from "@playwright/test";

import articlesFixture from "./fixtures/cms/articles.json" with { type: "json" };

const article = articlesFixture.docs[0]!;

test("blog articles list loads and can navigate to an article", async ({ page }) => {
  await page.goto("/blog");

  await expect(page).toHaveTitle(/Blog/);
  const element = page.getByText(article.title);
  await expect(element).toBeVisible();

  await element.click();

  await page.waitForURL(`/blog/${article.slug}`);
  expect(new URL(page.url()).pathname).toBe(`/blog/${article.slug}`);
});

test("invalid blog article slug shows not found page", async ({ page }) => {
  await page.goto("/blog/some-invalid-slug");

  await expect(page.getByText("We can't find this page")).toBeVisible();
});
