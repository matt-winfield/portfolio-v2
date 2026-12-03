import { notFound } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { yearsSince } from "@/features/experience/yearsSince";

import { contentSourceFor } from "./contentSource.server";

/**
 * Server functions for page content, from the visitor's content source (contentSource.server.ts).
 * `context.visitor` comes from the global visitor middleware (src/start.ts).
 */

export const getBlogIndex = createServerFn().handler(async ({ context: { visitor } }) => {
  const content = contentSourceFor(visitor);
  const [articles, startOfCareer] = await Promise.all([
    content.getArticles(),
    content.getStartOfCareer(),
  ]);
  return { articles, yearsOfExperience: yearsSince(startOfCareer) };
});

export const getArticle = createServerFn()
  .validator(z.object({ slug: z.string().min(1) }))
  .handler(async ({ data, context: { visitor } }) => {
    const content = contentSourceFor(visitor);
    const article = await content.getArticle(data.slug);
    if (!article) {
      throw notFound();
    }
    return article;
  });

export const getProjects = createServerFn().handler(({ context: { visitor } }) =>
  contentSourceFor(visitor).getProjects(),
);

export const getTechnologies = createServerFn().handler(({ context: { visitor } }) =>
  contentSourceFor(visitor).getTechnologies(),
);

export const getAbout = createServerFn().handler(async ({ context: { visitor } }) => {
  const content = contentSourceFor(visitor);
  const [experience, qualifications, startOfCareer] = await Promise.all([
    content.getExperience(),
    content.getQualifications(),
    content.getStartOfCareer(),
  ]);
  return { experience, qualifications, yearsOfExperience: yearsSince(startOfCareer) };
});

/** Which content source this visitor gets, for the /beta page. */
export const getContentSourceName = createServerFn().handler(
  ({ context: { visitor } }) => contentSourceFor(visitor).name,
);
