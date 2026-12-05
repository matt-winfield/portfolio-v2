import { expect, type Page, test } from "@playwright/test";

// The site in Spanish (features/i18n). The page text comes from messages/es.json whichever content
// source is on; the content is Spanish only from the CMS (flag-on): the built-in content is
// English, so flag-off shows English content under Spanish page text.

const cmsContent = () => test.info().project.name === "flag-on";

test.describe("with a browser that prefers Spanish", () => {
  test.use({ locale: "es-ES" });

  test("the about page is in Spanish", async ({ page }) => {
    await page.goto("/about");

    await expect(page.locator("html")).toHaveAttribute("lang", "es");
    await expect(page.getByRole("heading", { name: "Sobre mí", level: 1 })).toBeVisible();
    await expect(page.getByText(/más de \d+ años de experiencia/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Proyectos" })).toBeVisible();
    const role = cmsContent() ? "Desarrollador de software sénior" : "Senior Software Developer";
    await expect(page.getByText(role, { exact: true })).toBeVisible();
  });

  test("the blog lists articles in Spanish, with Spanish dates", async ({ page }) => {
    await page.goto("/blog");

    const title = cmsContent()
      ? "Cómo plantear las pruebas en una aplicación full-stack"
      : "How to approach testing, for a full-stack application";
    await expect(page.getByRole("link", { name: title })).toBeVisible();
    await expect(page.getByText("21 ago 2025")).toBeVisible();
    // Not translated: listed in English, and marked as English
    const untranslated = page.getByRole("link", {
      name: "Lazy Loading Translations in Remix using i18next",
    });
    await expect(untranslated).toBeVisible();
    await expect(page.locator('[lang="en"]', { has: untranslated })).toHaveCount(1);
  });

  test("an article that isn't translated yet shows in English, with a note", async ({ page }) => {
    await page.goto("/blog/lazy-loading-remix-translations");

    await expect(page.getByText("Este artículo aún no está disponible en español.")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Lazy Loading Translations in Remix using i18next" }),
    ).toHaveAttribute("lang", "en");
    await expect(page.getByRole("link", { name: "Volver al blog" })).toBeVisible();
  });

  test("a translated article has no note", async ({ page }) => {
    test.skip(!cmsContent(), "Only the CMS has Spanish articles");
    await page.goto("/blog/full-stack-testing");

    await expect(
      page.getByRole("heading", { name: "Cómo plantear las pruebas en una aplicación full-stack" }),
    ).toBeVisible();
    await expect(page.getByText("Este artículo aún no está disponible en español.")).toBeHidden();
  });

  test("the privacy policy is in Spanish", async ({ page }) => {
    await page.goto("/privacy-policy");

    await expect(
      page.getByRole("heading", { name: "Política de privacidad", level: 1 }),
    ).toBeVisible();
    await expect(page.getByText(/prevalece la versión en inglés/)).toBeVisible();
  });

  test("the language menu switches language, and the choice is remembered", async ({ page }) => {
    await page.goto("/about");

    await chooseLanguage(page, "Idioma: Español", "English");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { name: "About", level: 1 })).toBeVisible();

    // The browser still prefers Spanish, but the choice wins
    await page.reload();
    await expect(page.getByRole("heading", { name: "About", level: 1 })).toBeVisible();
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Projects" })).toBeVisible();

    await chooseLanguage(page, "Language: English", "Español");
    await expect(page.getByRole("link", { name: "Proyectos" })).toBeVisible();
  });
});

test.describe("west of UTC", () => {
  test.use({ timezoneId: "America/Los_Angeles" });

  test("dates show their own day, and the page hydrates", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/blog");

    // Kept at midnight UTC: the day before, in Los Angeles' time zone
    await expect(page.getByText("21 Aug 2025")).toBeVisible();
    await page.waitForLoadState("networkidle");
    expect(errors).toEqual([]);
  });
});

test("a browser that prefers English gets English", async ({ page }) => {
  await page.goto("/about");

  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { name: "About", level: 1 })).toBeVisible();
});

test("the language cookie wins over the browser's languages", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies([{ name: "locale", value: "es", url: baseURL }]);
  await page.goto("/about");

  await expect(page.getByRole("heading", { name: "Sobre mí", level: 1 })).toBeVisible();
});

test("a page's scripts only carry the messages it uses", async ({ page }) => {
  const scripts: Promise<string>[] = [];
  page.on("response", (response) => {
    if (response.request().resourceType() === "script") {
      scripts.push(response.text());
    }
  });
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "About", level: 1 })).toBeVisible();

  const code = (await Promise.all(scripts)).join("\n");
  // The about page's own message, in both languages (Paraglide keeps a message's languages together)
  expect(code).toContain("Qualifications");
  expect(code).toContain("Formación");
  // The article page's, which /about doesn't use
  expect(code).not.toContain("Back to blog");
  expect(code).not.toContain("Volver al blog");
});

async function chooseLanguage(page: Page, menu: string, language: string) {
  await page.getByRole("button", { name: menu }).first().click();
  await page.getByRole("menuitemradio", { name: language }).click();
  await page.waitForLoadState("load");
}
