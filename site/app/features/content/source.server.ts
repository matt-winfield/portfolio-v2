import {
  captureServerEvent,
  evaluateFlags,
  type FlagEvaluation,
} from "@/features/flags/flags.server";

import { cmsSource } from "./cmsSource.server";
import { staticSource } from "./staticSource.server";
import type { ContentSource } from "./types";

export interface RequestContent {
  content: ContentSource;
  evaluation: FlagEvaluation;
  /** Response headers for loaders that depend on the flag (see contentHeaders). */
  headers: Headers;
}

/**
 * The content source for this request: the CMS when the `cms-content` flag is on for this person,
 * otherwise the hardcoded content. If the CMS fails (and has nothing cached), the hardcoded
 * content is served instead and a `cms_fetch_failed` event is sent to PostHog.
 */
export async function getContent(request: Request): Promise<RequestContent> {
  const evaluation = await evaluateFlags(request);
  const content = evaluation.flags["cms-content"]
    ? withFallback(cmsSource, staticSource, evaluation.distinctId)
    : staticSource;
  return { content, evaluation, headers: contentHeaders() };
}

/**
 * While the flag exists, pages differ per person, so they must not be cached by shared caches.
 * Switch to `public, max-age=60, stale-while-revalidate=600` when the flag is removed.
 */
export function contentHeaders(): Headers {
  return new Headers({ "Cache-Control": "private, max-age=60", Vary: "Cookie" });
}

/** A source whose every call falls back to `fallback` if `primary` throws. */
export function withFallback(
  primary: ContentSource,
  fallback: ContentSource,
  distinctId: string,
): ContentSource {
  const wrap =
    <A extends unknown[], R>(
      method: string,
      call: (source: ContentSource, ...args: A) => Promise<R>,
    ) =>
    async (...args: A): Promise<R> => {
      try {
        return await call(primary, ...args);
      } catch (error) {
        console.error(`CMS ${method} failed; serving the hardcoded content`, error);
        captureServerEvent(distinctId, "cms_fetch_failed", {
          method,
          error: error instanceof Error ? error.message : String(error),
        });
        return call(fallback, ...args);
      }
    };

  return {
    name: primary.name,
    getArticles: wrap("getArticles", (source) => source.getArticles()),
    getArticle: wrap("getArticle", (source, slug: string) => source.getArticle(slug)),
    getProjects: wrap("getProjects", (source) => source.getProjects()),
    getTechnologies: wrap("getTechnologies", (source) => source.getTechnologies()),
    getExperience: wrap("getExperience", (source) => source.getExperience()),
    getQualifications: wrap("getQualifications", (source) => source.getQualifications()),
    getStartOfCareer: wrap("getStartOfCareer", (source) => source.getStartOfCareer()),
  };
}
