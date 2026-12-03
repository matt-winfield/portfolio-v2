import { queryOptions } from "@tanstack/react-query";

import {
  getAbout,
  getArticle,
  getBlogIndex,
  getContentSourceName,
  getProjects,
  getTechnologies,
} from "./content.functions";

/**
 * React Query options for page content. Route loaders prefetch them (ensureQueryData) during SSR
 * and navigation, and components read them with useSuspenseQuery. All keys start with "content",
 * so opting in or out at /beta can refetch the lot.
 */
export const contentQueries = {
  all: ["content"] as const,
  blogIndex: () => queryOptions({ queryKey: ["content", "blog"], queryFn: () => getBlogIndex() }),
  article: (slug: string) =>
    queryOptions({
      queryKey: ["content", "articles", slug],
      queryFn: () => getArticle({ data: { slug } }),
    }),
  projects: () => queryOptions({ queryKey: ["content", "projects"], queryFn: () => getProjects() }),
  technologies: () =>
    queryOptions({ queryKey: ["content", "technologies"], queryFn: () => getTechnologies() }),
  about: () => queryOptions({ queryKey: ["content", "about"], queryFn: () => getAbout() }),
  sourceName: () =>
    queryOptions({ queryKey: ["content", "source"], queryFn: () => getContentSourceName() }),
};
