// @vitest-environment node
import articlesFixture from "../../../e2e/fixtures/cms/articles.json";
import experienceFixture from "../../../e2e/fixtures/cms/experience.json";
import projectsFixture from "../../../e2e/fixtures/cms/projects.json";
import qualificationsFixture from "../../../e2e/fixtures/cms/qualifications.json";
import siteSettingsFixture from "../../../e2e/fixtures/cms/site-settings.json";
import technologiesFixture from "../../../e2e/fixtures/cms/technologies.json";
import {
  mapArticle,
  mapArticleSummary,
  mapProject,
  mapQualification,
  mapRole,
  mapTechnology,
} from "./cmsSource.server";
import type * as Cms from "./payload-types";
import { staticSource } from "./staticSource.server";
import type { RichTextNode } from "./types";

/**
 * The CMS was seeded from the hardcoded content (cms/src/seed). These fixtures are real responses
 * from a seeded CMS (recorded into e2e/fixtures/cms), so mapping them must give exactly what the
 * hardcoded content gives. This catches seed and mapping mistakes before anyone previews.
 */
const baseUrl = "https://cms.example.com";

const fileName = (url: string | undefined) => url?.split("/").pop();

describe("CMS content matches the hardcoded content", () => {
  it("articles", async () => {
    const cms = (articlesFixture.docs as unknown as Cms.Article[]).map((doc) =>
      mapArticleSummary(doc, baseUrl),
    );
    const hardcoded = await staticSource.getArticles();
    expect(cms.map(({ image, ...rest }) => ({ ...rest, image: fileName(image) }))).toEqual(
      hardcoded.map(({ image, ...rest }) => ({ ...rest, image: fileName(image) })),
    );
  });

  it("projects", async () => {
    const cms = await Promise.all(
      (projectsFixture.docs as unknown as Cms.Project[]).map((doc) => mapProject(doc, baseUrl)),
    );
    const hardcoded = await staticSource.getProjects();
    const comparable = (projects: typeof hardcoded) =>
      projects.map(({ body: _body, images, ...rest }) => ({
        ...rest,
        images: images.map((image) => ({ ...image, url: fileName(image.url) })),
      }));
    expect(comparable(cms)).toEqual(comparable(hardcoded));
  });

  it("technologies", async () => {
    const cms = (technologiesFixture.docs as unknown as Cms.Technology[]).map(mapTechnology);
    expect(cms).toEqual(await staticSource.getTechnologies());
  });

  it("experience", async () => {
    const cms = (experienceFixture.docs as unknown as Cms.Experience[]).map(mapRole);
    const withoutIds = (roles: typeof cms) => roles.map(({ id: _id, ...rest }) => rest);
    expect(withoutIds(cms)).toEqual(withoutIds(await staticSource.getExperience()));
  });

  it("qualifications", async () => {
    const cms = (qualificationsFixture.docs as unknown as Cms.Qualification[]).map(
      mapQualification,
    );
    const withoutIds = (items: typeof cms) => items.map(({ id: _id, ...rest }) => rest);
    expect(withoutIds(cms)).toEqual(withoutIds(await staticSource.getQualifications()));
  });

  it("start of career", async () => {
    expect(siteSettingsFixture.startOfCareer).toBe(await staticSource.getStartOfCareer());
  });

  it("article bodies keep their code blocks, line highlights and images", async () => {
    const doc = (articlesFixture.docs as unknown as Cms.Article[]).find(
      (a) => a.slug === "lazy-loading-remix-translations",
    )!;
    const article = await mapArticle(doc, baseUrl);
    const nodes = article.body.kind === "richText" ? article.body.nodes.flatMap(flatten) : [];

    const code = nodes.filter((node) => node.type === "code");
    expect(code).toHaveLength(15);
    expect(code[0]?.html).toContain("data-rehype-pretty-code-figure");
    expect(code.some((node) => node.html.includes("data-highlighted-line"))).toBe(true);

    const images = nodes.filter((node) => node.type === "image");
    expect(images.map((node) => fileName(node.image.url))).toEqual([
      "remix-translations-folder-structure.png",
      "remix-translations-namespace-safety.png",
      "remix-translations-key-safety.png",
    ]);
    expect(images[0]?.image.url).toMatch(/^https:\/\/cms\.example\.com\/api\/media\/file\//);
  });
});

function flatten(node: RichTextNode): RichTextNode[] {
  switch (node.type) {
    case "paragraph":
    case "heading":
    case "link":
      return [node, ...node.children.flatMap(flatten)];
    case "list":
      return [node, ...node.items.flat().flatMap(flatten)];
    case "quote":
      return [node, ...node.paragraphs.flat().flatMap(flatten)];
    default:
      return [node];
  }
}
