import { env } from "cloudflare:workers";

import { absoluteMediaUrl, type LexicalNode, prepareRichText } from "./cmsRichText.server";
import { baseLocale, type Locale } from "@/features/i18n/locale";
import { previewSecretHeader } from "@/features/preview/signature";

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

/**
 * Published content from the CMS (cms/), read anonymously from its REST API, in `locale`. Anything
 * not translated yet comes back in English (the CMS's fallback).
 */
export function cmsSource(locale: Locale): ContentSource {
  return cmsContent("published", locale);
}

/**
 * The CMS's latest drafts, for previews (features/preview). The CMS only gives drafts to requests
 * carrying PREVIEW_SECRET.
 */
export function cmsPreviewSource(locale: Locale): ContentSource {
  return cmsContent("drafts", locale);
}

/** Which versions of the CMS's documents to read. */
type Versions = "published" | "drafts";

function cmsContent(versions: Versions, locale: Locale): ContentSource {
  const find = <T>(collection: string, query: Record<string, string>) =>
    findDocs<T>(versions, collection, { ...query, locale });
  // Which language each article is really in: the CMS falls back to English silently
  const articleLanguage = async () => {
    if (locale === baseLocale) {
      return () => locale;
    }
    const translated = await find<Pick<Cms.Article, "id" | "title">>("articles", {
      "fallback-locale": "none",
      "select[title]": "true",
      depth: "0",
    });
    const ids = new Set(translated.filter((doc) => doc.title).map((doc) => doc.id));
    return (doc: Cms.Article) => (ids.has(doc.id) ? locale : baseLocale);
  };
  return {
    name: "cms",
    getArticles: async () => {
      const [docs, languageOf] = await Promise.all([
        find<Cms.Article>("articles", { sort: "-publishedAt", depth: "1" }),
        articleLanguage(),
      ]);
      return docs.map((doc) => mapArticleSummary(doc, env.CMS_URL, languageOf(doc)));
    },
    getArticle: async (slug) => {
      const [[doc], languageOf] = await Promise.all([
        find<Cms.Article>("articles", {
          "where[slug][equals]": slug.toLowerCase(),
          depth: "1",
          limit: "1",
        }),
        articleLanguage(),
      ]);
      return doc && mapArticle(doc, env.CMS_URL, languageOf(doc));
    },
    getProjects: async () =>
      Promise.all(
        (await find<Cms.Project>("projects", { sort: "order", depth: "1" })).map((doc) =>
          mapProject(doc, env.CMS_URL),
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
      const { startOfCareer } = await cmsGet<Cms.SiteSetting>(
        versions,
        "globals/site-settings",
        {},
      );
      // Required once published, but a draft may have cleared it: show the published one meanwhile
      return versions === "drafts" && !startOfCareer
        ? cmsSource(locale).getStartOfCareer()
        : startOfCareer;
    },
  };
}

// Mapping from the CMS's documents to what pages render. Exported for the parity test, which checks
// the seeded CMS content maps to exactly what the built-in content gives.

/** `language`: the language the article's text is in (see articleLanguage) */
export function mapArticleSummary(
  doc: Cms.Article,
  cmsUrl: string,
  language: Locale = baseLocale,
): ArticleSummary {
  return {
    slug: doc.slug,
    language,
    title: doc.title,
    description: doc.description ?? undefined,
    publishedAt: doc.publishedAt,
    updatedAt: doc.lastUpdatedAt ?? undefined,
    tags: doc.tags && doc.tags.length > 0 ? doc.tags : undefined,
    image: mediaUrl(doc.image, cmsUrl),
  };
}

export async function mapArticle(
  doc: Cms.Article,
  cmsUrl: string,
  language: Locale = baseLocale,
): Promise<Article> {
  return {
    ...mapArticleSummary(doc, cmsUrl, language),
    body: { kind: "richText", nodes: await richText(doc.content, cmsUrl) },
  };
}

export async function mapProject(doc: Cms.Project, cmsUrl: string): Promise<Project> {
  return {
    slug: doc.slug,
    name: doc.name,
    codeUrl: doc.codeUrl,
    demoUrl: doc.demoUrl ?? undefined,
    images: (doc.images ?? []).flatMap(({ image, altText }) => {
      const url = mediaUrl(image, cmsUrl);
      return url ? [{ url, altText }] : [];
    }),
    technologies: (doc.technologies ?? []).flatMap((technology) =>
      typeof technology === "object" ? [mapTechnology(technology)] : [],
    ),
    body: { kind: "richText", nodes: await richText(doc.content, cmsUrl) },
  };
}

export function mapTechnology(doc: Cms.Technology): Technology {
  // Required once published, but a draft may not have any yet
  return { name: doc.name, iconKeys: doc.iconKeys ?? [] };
}

export function mapRole(doc: Cms.Experience): Role {
  return {
    id: String(doc.id),
    title: doc.title,
    company: doc.company,
    startDate: doc.startDate || undefined,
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

/** How long CMS responses are cached at the edge (Workers Cache API). */
const cacheSeconds = 60;

async function findDocs<T>(
  versions: Versions,
  collection: string,
  query: Record<string, string>,
): Promise<T[]> {
  const result = await cmsGet<{ docs: T[] }>(versions, collection, { limit: "100", ...query });
  return result.docs;
}

/**
 * GET from the CMS's REST API. Goes through the CMS service binding in production; locally and in
 * tests there's no binding, so it fetches CMS_URL. A failed request throws: there's no fallback to
 * the built-in content.
 *
 * Published content is cached for a minute in the Workers Cache API. Drafts aren't cached, so a
 * preview shows each save straight away, and the secret never goes into a cache.
 */
async function cmsGet<T>(
  versions: Versions,
  path: string,
  query: Record<string, string>,
): Promise<T> {
  if (versions === "drafts") {
    // Preview mode needs the secret too, so it's set whenever drafts are read
    const secret = env.PREVIEW_SECRET ?? "";
    const url = `${env.CMS_URL}/api/${path}?${new URLSearchParams({ ...query, draft: "true" })}`;
    const response = await cmsFetch(
      new Request(url, { headers: { [previewSecretHeader]: secret } }),
    );
    return (await response.json()) as T;
  }

  const url = `${env.CMS_URL}/api/${path}?${new URLSearchParams(query)}`;
  const cache = await caches.open("cms");
  const cached = await cache.match(url);
  if (cached) {
    return (await cached.json()) as T;
  }

  const response = await cmsFetch(new Request(url));
  const body = await response.text();
  await cache.put(
    url,
    new Response(body, {
      headers: { "Content-Type": "application/json", "Cache-Control": `max-age=${cacheSeconds}` },
    }),
  );
  return JSON.parse(body) as T;
}

async function cmsFetch(request: Request): Promise<Response> {
  const response = env.CMS ? await env.CMS.fetch(request) : await fetch(request);
  if (!response.ok) {
    throw new Error(`CMS request failed: ${response.status} ${request.url}`);
  }
  return response;
}

function mediaUrl(
  media: number | Cms.Media | null | undefined,
  cmsUrl: string,
): string | undefined {
  return media && typeof media === "object" && media.url
    ? absoluteMediaUrl(media.url, cmsUrl)
    : undefined;
}

async function richText(content: { root: unknown } | null | undefined, cmsUrl: string) {
  // Required once published, but a draft may not have a body yet
  if (!content?.root) {
    return [];
  }
  // The CMS's rich text JSON, as the site reads it (see LexicalNode)
  return prepareRichText(content.root as LexicalNode, cmsUrl);
}
