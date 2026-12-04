import { articles, type StaticArticle } from "./articles";
import { experience, startOfCareer } from "./experience";
import { projects } from "./projects";
import { qualifications } from "./qualifications";
import { technologies } from "./technologies";
import type { ArticleSummary, ContentSource } from "./types";

/**
 * The content that was hardcoded in the site before the CMS, in English only. Served while the
 * `cms-content` flag is off, and as the fallback if the CMS can't be reached. Removed once the flag is fully rolled
 * out (docs/plans/payload-cms-d1.md §9.6).
 */
export const staticSource: ContentSource = {
  name: "static",
  getArticles: async () => articles.map(toSummary),
  getArticle: async (slug) => {
    const article = articles.find((a) => a.slug.toLowerCase() === slug.toLowerCase());
    return (
      article && {
        ...toSummary(article),
        languages: { ...toSummary(article).languages, body: "en" },
        body: { kind: "mdx", key: `articles/${article.slug}` },
      }
    );
  },
  getProjects: async () =>
    projects.map(({ bodyKey, ...project }) => ({
      ...project,
      body: { kind: "mdx", key: bodyKey },
    })),
  getTechnologies: async () => technologies,
  getExperience: async () =>
    experience.map((role) => ({
      id: role.id,
      title: role.title,
      company: role.company,
      startDate: role.startDate.toISOString(),
      endDate: role.endDate?.toISOString(),
    })),
  getQualifications: async () => qualifications,
  getStartOfCareer: async () => startOfCareer.toISOString(),
};

function toSummary(article: StaticArticle): ArticleSummary {
  return {
    slug: article.slug,
    languages: { title: "en", description: "en", tags: "en" },
    title: article.title,
    description: article.description,
    publishedAt: article.publishedAt?.toISOString(),
    updatedAt: article.updatedAt?.toISOString(),
    tags: article.tags,
    image: article.image,
  };
}
