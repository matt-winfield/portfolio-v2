import { absoluteMediaUrl, type LexicalNode, prepareRichText } from "./cmsRichText.server";
import type * as Cms from "./payload-types";
import type {
  Article,
  ArticleSummary,
  ContentSource,
  Project,
  Qualification,
  Role,
  Technology,
} from "./types";

/** The CMS's public REST API. Deployed by cms/ (docs/plans/payload-cms-d1.md). */
export const cmsUrl = process.env.CMS_URL ?? "https://cms.matt-winfield.com";

/** Content from the CMS, read anonymously over REST and cached (see cachedFetch). */
export const cmsSource: ContentSource = {
  name: "cms",
  getArticles: async () =>
    (await find<Cms.Article>("articles", { sort: "-publishedAt", depth: "1" })).map((doc) =>
      mapArticleSummary(doc, cmsUrl),
    ),
  getArticle: async (slug) => {
    const [doc] = await find<Cms.Article>("articles", {
      "where[slug][equals]": slug.toLowerCase(),
      depth: "1",
      limit: "1",
    });
    return doc && mapArticle(doc, cmsUrl);
  },
  getProjects: async () =>
    Promise.all(
      (await find<Cms.Project>("projects", { sort: "order", depth: "1" })).map((doc) =>
        mapProject(doc, cmsUrl),
      ),
    ),
  getTechnologies: async () =>
    (
      await find<Cms.Technology>("technologies", {
        sort: "order",
        "where[showOnSkillsPage][equals]": "true",
      })
    ).map(mapTechnology),
  getExperience: async () =>
    (await find<Cms.Experience>("experience", { sort: "-startDate" })).map(mapRole),
  getQualifications: async () =>
    (await find<Cms.Qualification>("qualifications", { sort: "order" })).map(mapQualification),
  getStartOfCareer: async () => {
    const settings = await cachedFetch<Cms.SiteSetting>("globals/site-settings", {});
    return settings.startOfCareer;
  },
};

// Mapping from the CMS's documents to the view models. Exported for the parity test, which checks
// the seeded CMS content maps to exactly what the hardcoded content gives.

export function mapArticleSummary(doc: Cms.Article, baseUrl: string): ArticleSummary {
  return {
    slug: doc.slug,
    title: doc.title,
    description: doc.description ?? undefined,
    publishedAt: doc.publishedAt,
    updatedAt: doc.lastUpdatedAt ?? undefined,
    tags: doc.tags && doc.tags.length > 0 ? doc.tags : undefined,
    image: mediaUrl(doc.image, baseUrl),
  };
}

export async function mapArticle(doc: Cms.Article, baseUrl: string): Promise<Article> {
  return {
    ...mapArticleSummary(doc, baseUrl),
    body: { kind: "richText", root: await richText(doc.content, baseUrl) },
  };
}

export async function mapProject(doc: Cms.Project, baseUrl: string): Promise<Project> {
  return {
    slug: doc.slug,
    name: doc.name,
    codeUrl: doc.codeUrl,
    demoUrl: doc.demoUrl ?? undefined,
    images: (doc.images ?? []).flatMap(({ image, altText }) => {
      const url = mediaUrl(image, baseUrl);
      return url ? [{ url, altText }] : [];
    }),
    technologies: (doc.technologies ?? []).flatMap((technology) =>
      typeof technology === "object" ? [mapTechnology(technology)] : [],
    ),
    body: { kind: "richText", root: await richText(doc.content, baseUrl) },
  };
}

export function mapTechnology(doc: Cms.Technology): Technology {
  return { name: doc.name, iconKeys: doc.iconKeys };
}

export function mapRole(doc: Cms.Experience): Role {
  return {
    id: String(doc.id),
    title: doc.title,
    company: doc.company,
    startDate: doc.startDate,
    endDate: doc.endDate ?? undefined,
  };
}

export function mapQualification(doc: Cms.Qualification): Qualification {
  return {
    id: String(doc.id),
    title: doc.title,
    institution: doc.institution,
    grade: doc.grade,
  };
}

/** Responses are cached this long, and served stale (if the CMS is down) for up to a day. */
const cacheTtlMs = 60_000;
const staleTtlMs = 24 * 60 * 60_000;
const requestTimeoutMs = 3_000;

const cache = new Map<string, { value: unknown; fetchedAt: number }>();

async function find<T>(collection: string, query: Record<string, string>): Promise<T[]> {
  const result = await cachedFetch<{ docs: T[] }>(collection, { limit: "100", ...query });
  return result.docs;
}

/**
 * GET from the CMS API, cached in memory for a minute. If the CMS fails, a cached copy up to a day
 * old is served instead; with nothing cached, the error is thrown (and the caller falls back to
 * the hardcoded content, see source.server.ts).
 */
async function cachedFetch<T>(path: string, query: Record<string, string>): Promise<T> {
  const url = `${cmsUrl}/api/${path}?${new URLSearchParams(query)}`;
  const cached = cache.get(url);
  const now = Date.now();
  if (cached && now - cached.fetchedAt < cacheTtlMs) {
    return cached.value as T;
  }
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(requestTimeoutMs) });
    if (!response.ok) {
      throw new Error(`CMS request failed: ${response.status} ${url}`);
    }
    const value = (await response.json()) as T;
    cache.set(url, { value, fetchedAt: now });
    return value;
  } catch (error) {
    if (cached && now - cached.fetchedAt < staleTtlMs) {
      console.warn(`Serving stale CMS content for ${url}:`, error);
      return cached.value as T;
    }
    throw error;
  }
}

function mediaUrl(
  media: number | Cms.Media | null | undefined,
  baseUrl: string,
): string | undefined {
  return media && typeof media === "object" && media.url
    ? absoluteMediaUrl(media.url, baseUrl)
    : undefined;
}

function richText(content: { root: unknown }, baseUrl: string) {
  return prepareRichText(content.root as LexicalNode, { cmsUrl: baseUrl });
}
