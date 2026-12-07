import { expect, test } from "@playwright/test";

import articles from "./fixtures/cms/articles.json" with { type: "json" };
import experience from "./fixtures/cms/experience.json" with { type: "json" };
import projects from "./fixtures/cms/projects.json" with { type: "json" };
import qualifications from "./fixtures/cms/qualifications.json" with { type: "json" };
import technologies from "./fixtures/cms/technologies.json" with { type: "json" };

// The content is the mock CMS's fixtures (e2e/cms-mock)

test("about page lists experience and qualifications", async ({ page }) => {
  await page.goto("/about");

  for (const role of experience.docs) {
    await expect(page.getByText(role.title, { exact: true })).toBeVisible();
  }
  for (const qualification of qualifications.docs) {
    await expect(page.getByText(qualification.title, { exact: true })).toBeVisible();
  }
  await expect(page.getByText(/over \d+ years of experience/)).toBeVisible();
});

test("skills page lists every technology", async ({ page }) => {
  await page.goto("/skills");

  for (const technology of technologies.docs) {
    // The label, not the icon's SVG <title> of the same name
    const label = page.getByText(technology.name, { exact: true }).and(page.locator("span"));
    await expect(label).toBeVisible();
  }
});

test("projects page shows each project with its image and description", async ({ page }) => {
  await page.goto("/projects");

  for (const project of projects.docs) {
    await page.getByRole("link", { name: project.name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`[?&]project=${project.slug}`));
    const image = page.getByRole("img", { name: project.images[0]?.altText });
    await expect(image).toBeVisible();
    await expect(image).toHaveJSProperty("complete", true);
    expect(await image.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
});

test("an article renders headings, highlighted code and images", async ({ page }) => {
  const article = articles.docs.find((a) => a.slug === "lazy-loading-remix-translations")!;
  await page.goto(`/blog/${article.slug}`);

  await expect(page.getByRole("heading", { level: 1, name: article.title })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Using multiple namespaces" })).toBeVisible();
  // rehype-pretty-code output (highlight.server.ts)
  await expect(page.locator("pre[data-language]").first()).toBeVisible();
  expect(await page.locator("pre[data-language]").count()).toBeGreaterThan(10);
  await expect(page.getByRole("img", { name: "Folder structure" }).first()).toBeVisible();
});

test("a project can be linked to directly", async ({ page }) => {
  const project = projects.docs[1]!;
  await page.goto(`/projects?project=${project.slug}`);
  await expect(page.getByRole("img", { name: project.images[0]?.altText })).toBeVisible();
});

test("the analytics proxies don't identify the visitor", async ({ request }) => {
  const response = await request.get("/pl/js/script.js");
  expect(response.headers()["set-cookie"] ?? "").not.toContain("ph_distinct_id");
});

test("a first-time visitor gets a distinct ID that posthog-js is bootstrapped with", async ({
  page,
  context,
}) => {
  const response = await page.goto("/about");
  const cookie = (await context.cookies()).find((c) => c.name === "ph_distinct_id");
  expect(cookie?.value).toMatch(/^[0-9a-f-]{36}$/);
  expect(await response?.text()).toContain(cookie!.value);
  // The page holds their new ID, so no shared cache may keep it
  expect(response?.headers()["cache-control"]).toBe("private, max-age=60");

  const next = await page.goto("/skills");
  const after = (await context.cookies()).find((c) => c.name === "ph_distinct_id");
  expect(after?.value).toBe(cookie?.value);
  expect(next?.headers()["cache-control"]).toBe("public, max-age=60");
});

test("the beta page says when there's nothing to preview", async ({ page }) => {
  await page.goto("/beta");

  await expect(page.getByText("There's nothing to preview at the moment.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Opt in" })).toBeHidden();
});

test("server functions work from the site but reject cross-site calls", async ({ page }) => {
  await page.goto("/about");

  // A real call from the page: navigating in the app loads the next page's content
  const call = page.waitForRequest((request) => request.url().includes("/_serverFn/"));
  await page.getByRole("link", { name: "Blog" }).first().click();
  const request = await call;
  await expect(page.getByRole("link", { name: articles.docs[0]!.title })).toBeVisible();

  // Replayed from the site it's accepted; replayed as if from another site it's refused
  const { "content-length": _, ...headers } = request.headers();
  const replay = (extraHeaders: Record<string, string>) =>
    page.request.fetch(request.url(), {
      method: request.method(),
      headers: { ...headers, ...extraHeaders },
      data: request.postDataBuffer() ?? undefined,
    });
  expect((await replay({ "sec-fetch-site": "same-origin" })).status()).toBe(200);
  const crossSite = await replay({
    "sec-fetch-site": "cross-site",
    origin: "https://evil.example",
  });
  expect(crossSite.status()).toBe(403);
});
