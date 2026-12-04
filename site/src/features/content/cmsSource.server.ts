import { env } from "cloudflare:workers";

import { absoluteMediaUrl, type LexicalNode, prepareRichText } from "./cmsRichText.server";
import { baseLocale, type Locale } from "@/features/i18n/locale";
import { previewSecretHeader } from "@/features/preview/signature";

import type * as Cms from "./payload-types";
import type {
  Article,
  ArticleSummary,
  ArticleText,
  ContentSource,
  Project,
  Qualification,
  Role,
  SummaryText,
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
  /**
   * Which language each part of the articles `query` finds is really in. The CMS fills untranslated
   * fields with English silently, so this asks again for the same articles without that fallback
   * and sees which `parts` have text of their own.
   */
  const articleLanguages = async <Part extends ArticleText>(
    query: Record<string, string>,
    parts: readonly Part[],
  ): Promise<(doc: Cms.Article) => Record<Part, Locale>> => {
    const inLanguage = (has: (part: Part) => boolean) =>
      Object.fromEntries(parts.map((part) => [part, has(part) ? locale : baseLocale])) as Record<
        Part,
        Locale
      >;
    if (locale === baseLocale) {
      return () => inLanguage(() => true);
    }
    const own = await find<Cms.Article>("articles", {
      ...query,
      "fallback-locale": "none",
      depth: "0",
      ...Object.fromEntries(parts.map((part) => [`select[${articleFields[part]}]`, "true"])),
    });
    const byId = new Map(own.map((doc) => [doc.id, doc]));
    return (doc) => inLanguage((part) => hasText(byId.get(doc.id)?.[articleFields[part]]));
  };
  return {
    name: "cms",
    getArticles: async () => {
      const query = { sort: "-publishedAt" };
      const [docs, languagesOf] = await Promise.all([
        find<Cms.Article>("articles", { ...query, depth: "1" }),
        articleLanguages(query, summaryParts),
      ]);
      return docs.map((doc) => mapArticleSummary(doc, env.CMS_URL, languagesOf(doc)));
    },
    getArticle: async (slug) => {
      const query = { "where[slug][equals]": slug.toLowerCase(), limit: "1" };
      const [[doc], languagesOf] = await Promise.all([
        find<Cms.Article>("articles", { ...query, depth: "1" }),
        articleLanguages(query, [...summaryParts, "body"]),
      ]);
      if (!doc) {
        return undefined;
      }
      // Payload only falls back to English for a missing body, not an emptied one (the editor
      // saves an empty paragraph): show the English body, as the languages already say
      if (locale !== baseLocale && !hasText(doc.content)) {
        const [english] = await findDocs<Pick<Cms.Article, "content">>(versions, "articles", {
          ...query,
          locale: baseLocale,
          depth: "1",
          "select[content]": "true",
        });
        return mapArticle(
          { ...doc, content: english?.content ?? doc.content },
          env.CMS_URL,
          languagesOf(doc),
        );
      }
      return mapArticle(doc, env.CMS_URL, languagesOf(doc));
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

/** `languages`: the language each part of the article's text is in (see articleLanguages) */
export function mapArticleSummary(
  doc: Cms.Article,
  cmsUrl: string,
  languages: Record<SummaryText, Locale> = inEnglish(summaryParts),
): ArticleSummary {
  return {
    slug: doc.slug,
    languages,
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
  languages: Record<ArticleText, Locale> = inEnglish([...summaryParts, "body"]),
): Promise<Article> {
  return {
    ...mapArticleSummary(doc, cmsUrl, languages),
    languages,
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

/** The parts of an article's text in the blog index */
const summaryParts = ["title", "description", "tags"] as const satisfies SummaryText[];

/** Each part of an article's text, by its CMS field */
const articleFields = {
  title: "title",
  description: "description",
  tags: "tags",
  body: "content",
} as const satisfies Record<ArticleText, keyof Cms.Article>;

function inEnglish<Part extends ArticleText>(parts: readonly Part[]): Record<Part, Locale> {
  return Object.fromEntries(parts.map((part) => [part, baseLocale])) as Record<Part, Locale>;
}

/** Whether a field has text: not empty, and for rich text, more than one empty paragraph */
function hasText(value: unknown): boolean {
  if (typeof value === "string") {
    return value.trim() !== "";
  }
  if (Array.isArray(value)) {
    return value.length > 0;
  }
  const children = (value as { root?: { children?: { type?: string; children?: unknown[] }[] } })
    ?.root?.children;
  return !!children?.some((node) => node.type !== "paragraph" || (node.children?.length ?? 0) > 0);
}
