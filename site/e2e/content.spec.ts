import { expect, test } from "@playwright/test";

import { articles } from "@/features/content/articles";
import { experience } from "@/features/content/experience";
import { projects } from "@/features/content/projects";
import { qualifications } from "@/features/content/qualifications";
import { technologies } from "@/features/content/technologies";

// These run against both the hardcoded content (flag-off) and the CMS (flag-on). The CMS was
// seeded from the hardcoded content, so both should show the same thing.

test("about page lists experience and qualifications", async ({ page }) => {
  await page.goto("/about");

  for (const role of experience) {
    await expect(page.getByText(role.title, { exact: true })).toBeVisible();
  }
  for (const qualification of qualifications) {
    await expect(page.getByText(qualification.title, { exact: true })).toBeVisible();
  }
  await expect(page.getByText(/over \d+ years of experience/)).toBeVisible();
});

test("skills page lists every technology", async ({ page }) => {
  await page.goto("/skills");

  for (const technology of technologies) {
    // The label, not the icon's SVG <title> of the same name
    const label = page.getByText(technology.name, { exact: true }).and(page.locator("span"));
    await expect(label).toBeVisible();
  }
});

test("projects page shows each project with its image and description", async ({ page }) => {
  await page.goto("/projects");

  for (const project of projects) {
    await page.getByRole("button", { name: project.name, exact: true }).click();
    const image = page.getByRole("img", { name: project.images[0]?.altText });
    await expect(image).toBeVisible();
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test("an article renders headings, highlighted code and images", async ({ page }) => {
  const article = articles.find((a) => a.slug === "lazy-loading-remix-translations")!;
  await page.goto(`/blog/${article.slug}`);

  await expect(page.getByRole("heading", { level: 1, name: article.title })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Using multiple namespaces" })).toBeVisible();
  // rehype-pretty-code output, from MDX or from the CMS's code blocks
  await expect(page.locator("pre[data-language]").first()).toBeVisible();
  expect(await page.locator("pre[data-language]").count()).toBeGreaterThan(10);
  await expect(page.getByRole("img", { name: "Folder structure" }).first()).toBeVisible();
});

test("the beta page shows which content source is in use", async ({ page }, testInfo) => {
  await page.goto("/beta");

  const source = testInfo.project.name === "flag-on" ? "the CMS" : "the site's built-in content";
  await expect(page.getByText(source)).toBeVisible();
});
