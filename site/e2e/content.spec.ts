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
    await page.getByRole("link", { name: project.name, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`[?&]project=${project.slug}`));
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

test("a project can be linked to directly", async ({ page }) => {
  const project = projects[1]!;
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

  await page.goto("/skills");
  const after = (await context.cookies()).find((c) => c.name === "ph_distinct_id");
  expect(after?.value).toBe(cookie?.value);
});

test("the beta page shows which content source is in use", async ({ page }, testInfo) => {
  await page.goto("/beta");

  const source = testInfo.project.name === "flag-on" ? "the CMS" : "the site's built-in content";
  await expect(page.getByText(source)).toBeVisible();
});

test("the beta page says when an opt-in isn't taking effect", async ({ page }, testInfo) => {
  await page.goto("/beta");
  await page.getByRole("button", { name: "Opt in" }).click();
  await expect(page.getByRole("button", { name: "Opt out" })).toBeVisible();

  const warning = page.getByText("you're not previewing anything");
  if (testInfo.project.name === "flag-on") {
    await expect(warning).toBeHidden();
    await expect(page.getByRole("link", { name: "CMS preview" })).toBeVisible();
  } else {
    await expect(warning).toBeVisible();
    await expect(page.getByRole("link", { name: "CMS preview" })).toBeHidden();
  }
});

test("server functions work from the site but reject cross-site calls", async ({
  page,
  context,
}) => {
  await page.goto("/beta");

  // A real call from the page: opting in sets the beta cookie
  const call = page.waitForRequest(
    (request) => request.method() === "POST" && request.url().includes("/_serverFn/"),
  );
  await page.getByRole("button", { name: "Opt in" }).click();
  const request = await call;
  await expect(page.getByText("(opted in)")).toBeVisible();
  expect((await context.cookies()).some((cookie) => cookie.name === "ff_beta")).toBe(true);

  // Replayed from the site it's accepted; replayed as if from another site it's refused
  const { "content-length": _, ...headers } = request.headers();
  const replay = (extraHeaders: Record<string, string>) =>
    page.request.fetch(request.url(), {
      method: "POST",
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
