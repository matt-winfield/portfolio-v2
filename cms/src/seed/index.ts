import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import config from "@payload-config";
import {
  convertMarkdownToLexical,
  editorConfigFactory,
  type SanitizedServerEditorConfig,
} from "@payloadcms/richtext-lexical";
import { getPayload, type Payload } from "payload";

import {
  articles,
  experience,
  projects,
  qualifications,
  startOfCareer,
  technologies,
} from "./data/content";
import * as spanish from "./data/content.es";
import { editor } from "../fields/richText";
import {
  applyCodeHighlights,
  prepareMarkdown,
  replaceImagePlaceholders,
  splitQuoteParagraphs,
} from "./markdown";

/**
 * One-time import of the content that used to be hardcoded in the site, and its Spanish
 * translation. Create-only and idempotent: each document is matched by a natural key and skipped
 * if it already exists, and Spanish is only added to documents that have none, so edits made in
 * the CMS are never overwritten. Runs in CI after `payload migrate` (with remote bindings),
 * or locally against local D1 with `pnpm seed`.
 */

const dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(dirname, "data");
/** The site's public/images, where the original images live */
const imagesDir = path.resolve(dirname, "../../../site/public/images");

const counts: Record<string, { created: number; skipped: number }> = {};

await main();

async function main(): Promise<void> {
  const payload = await getPayload({ config });
  // fromEditor, not default: default is Lexical's default features, without our code block
  const editorConfig = await editorConfigFactory.fromEditor({
    config: payload.config,
    editor,
  });

  try {
    const mediaIds = await seedMedia(payload);
    const technologyIds = await seedTechnologies(payload);
    await seedProjects(payload, editorConfig, mediaIds, technologyIds);
    await seedArticles(payload, editorConfig, mediaIds);
    await seedExperience(payload);
    await seedQualifications(payload);
    await seedSiteSettings(payload);
    await publishVersionless(payload);
    await seedSpanish(payload, editorConfig, mediaIds);
  } catch (error) {
    // Validation errors keep their details (which field, why) in `data`
    const details = (error as { data?: unknown }).data;
    console.error(error, details ? JSON.stringify(details, null, 2) : "");
    report();
    process.exit(1);
  }

  report();
  process.exit(0);
}

/** Uploads every image the content references. Returns file name → media ID. */
async function seedMedia(payload: Payload): Promise<Map<string, number | string>> {
  const files = new Map<string, string>();
  for (const project of projects) {
    for (const image of project.images) {
      files.set(image.file, image.altText);
    }
  }
  for (const article of articles) {
    if (article.image) {
      files.set(article.image, article.title);
    }
    // Images in the body: their Markdown alt text becomes the media's alt text
    for (const image of prepareMarkdown(readBody("articles", article.bodyFile)).images) {
      files.set(image.file, files.get(image.file) ?? (image.alt || image.file));
    }
  }

  const ids = new Map<string, number | string>();
  for (const [file, alt] of files) {
    const existing = await findOne(payload, "media", {
      filename: { equals: file },
    });
    if (existing) {
      ids.set(file, existing.id);
      count("media", false);
      continue;
    }
    const created = await payload.create({
      collection: "media",
      data: { alt },
      filePath: path.join(imagesDir, file),
      overrideAccess: true,
    });
    ids.set(file, created.id);
    count("media", true);
  }
  return ids;
}

/** Returns technology name → ID. */
async function seedTechnologies(payload: Payload): Promise<Map<string, number | string>> {
  const ids = new Map<string, number | string>();
  for (const [order, technology] of technologies.entries()) {
    const existing = await findOne(payload, "technologies", {
      name: { equals: technology.name },
    });
    if (existing) {
      ids.set(technology.name, existing.id);
      count("technologies", false);
      continue;
    }
    const created = await payload.create({
      collection: "technologies",
      data: {
        _status: "published",
        name: technology.name,
        iconKeys: technology.iconKeys as never,
        showOnSkillsPage: technology.showOnSkillsPage ?? true,
        order,
      },
      overrideAccess: true,
    });
    ids.set(technology.name, created.id);
    count("technologies", true);
  }
  return ids;
}

async function seedProjects(
  payload: Payload,
  editorConfig: SanitizedServerEditorConfig,
  mediaIds: Map<string, number | string>,
  technologyIds: Map<string, number | string>,
): Promise<void> {
  for (const [order, project] of projects.entries()) {
    if (
      await findOne(payload, "projects", {
        slug: { equals: project.slug },
      })
    ) {
      count("projects", false);
      continue;
    }
    await payload.create({
      collection: "projects",
      data: {
        _status: "published",
        slug: project.slug,
        name: project.name,
        codeUrl: project.codeUrl,
        demoUrl: project.demoUrl,
        images: project.images.map((image) => ({
          image: required(mediaIds, image.file) as number,
          altText: image.altText,
        })),
        content: toLexical(editorConfig, readBody("projects", project.bodyFile), mediaIds),
        technologies: project.technologies.map((name) => required(technologyIds, name) as number),
        order,
      },
      overrideAccess: true,
    });
    count("projects", true);
  }
}

async function seedArticles(
  payload: Payload,
  editorConfig: SanitizedServerEditorConfig,
  mediaIds: Map<string, number | string>,
): Promise<void> {
  for (const article of articles) {
    if (
      await findOne(payload, "articles", {
        slug: { equals: article.slug },
      })
    ) {
      count("articles", false);
      continue;
    }
    await payload.create({
      collection: "articles",
      data: {
        _status: "published",
        slug: article.slug,
        title: article.title,
        description: article.description,
        publishedAt: article.publishedAt,
        lastUpdatedAt: article.lastUpdatedAt,
        tags: article.tags,
        image: article.image ? (required(mediaIds, article.image) as number) : undefined,
        content: toLexical(editorConfig, readBody("articles", article.bodyFile), mediaIds),
      },
      overrideAccess: true,
    });
    count("articles", true);
  }
}

async function seedExperience(payload: Payload): Promise<void> {
  for (const role of experience) {
    const existing = await findOne(payload, "experience", {
      and: [{ title: { equals: role.title } }, { company: { equals: role.company } }],
    });
    if (existing) {
      count("experience", false);
      continue;
    }
    await payload.create({
      collection: "experience",
      data: { ...role, _status: "published" },
      overrideAccess: true,
    });
    count("experience", true);
  }
}

async function seedQualifications(payload: Payload): Promise<void> {
  for (const [order, qualification] of qualifications.entries()) {
    const existing = await findOne(payload, "qualifications", {
      and: [
        { title: { equals: qualification.title } },
        { institution: { equals: qualification.institution } },
      ],
    });
    if (existing) {
      count("qualifications", false);
      continue;
    }
    await payload.create({
      collection: "qualifications",
      data: { _status: "published", ...qualification, order },
      overrideAccess: true,
    });
    count("qualifications", true);
  }
}

async function seedSiteSettings(payload: Payload): Promise<void> {
  const settings = await payload.findGlobal({
    slug: "site-settings",
    overrideAccess: true,
  });
  if (settings.startOfCareer) {
    count("site-settings", false);
    return;
  }
  await payload.updateGlobal({
    slug: "site-settings",
    data: { startOfCareer, _status: "published" },
    overrideAccess: true,
  });
  count("site-settings", true);
}

/**
 * Drafts were turned on after content existed (migration 20261203_233000_content_drafts), and
 * previews read drafts from the version history, which that content didn't have yet. Re-publishes
 * each document with no versions, so it gets its first one. Does nothing once every one has.
 */
async function publishVersionless(payload: Payload): Promise<void> {
  const collections = [
    "technologies",
    "projects",
    "articles",
    "experience",
    "qualifications",
  ] as const;
  for (const collection of collections) {
    const { docs } = await payload.find({
      collection,
      limit: 0,
      depth: 0,
      overrideAccess: true,
    });
    for (const doc of docs) {
      const { totalDocs } = await payload.countVersions({
        collection,
        where: { parent: { equals: doc.id } },
        overrideAccess: true,
      });
      if (totalDocs === 0) {
        await payload.update({
          collection,
          id: doc.id,
          data: { _status: "published" },
          depth: 0,
          overrideAccess: true,
        });
      }
      count(`${collection} versions`, totalDocs === 0);
    }
  }
  const { totalDocs } = await payload.countGlobalVersions({
    global: "site-settings",
    overrideAccess: true,
  });
  if (totalDocs === 0) {
    await payload.updateGlobal({
      slug: "site-settings",
      data: { _status: "published" },
      overrideAccess: true,
    });
  }
  count("site-settings versions", totalDocs === 0);
}

/**
 * Adds the Spanish translations (data/content.es.ts) to published documents that have no Spanish
 * yet. A document is matched by the same natural key as above; one that's been renamed in the CMS
 * is skipped. So is one whose latest version isn't published (never published, or with unpublished
 * edits): saving the translation would publish it, or bury the editor's draft under a new published
 * version. Untranslated fields fall back to English (payload.config.ts).
 */
async function seedSpanish(
  payload: Payload,
  editorConfig: SanitizedServerEditorConfig,
  mediaIds: Map<string, number | string>,
): Promise<void> {
  const es = { locale: "es", depth: 0, overrideAccess: true } as const;
  // Reads a document's own Spanish, without falling back to English
  const hasSpanish = async (
    collection: "articles" | "projects" | "experience" | "qualifications" | "media",
    id: number | string,
    field: string,
  ) => {
    const doc = await payload.findByID({ collection, id, ...es, fallbackLocale: false });
    return !!(doc as unknown as Record<string, unknown>)[field];
  };
  // Whether the document is published, with no newer draft (`draft: true` reads the latest version)
  const isPublished = async (
    collection: "articles" | "projects" | "experience" | "qualifications",
    id: number | string,
  ) => {
    const { _status: status } = await payload.findByID({
      collection,
      id,
      draft: true,
      depth: 0,
      overrideAccess: true,
    });
    return status === "published";
  };

  for (const [file, alt] of Object.entries(spanish.mediaAlt)) {
    const id = mediaIds.get(file);
    const added = id !== undefined && !(await hasSpanish("media", id, "alt"));
    if (added) {
      await payload.update({ collection: "media", id, data: { alt }, ...es });
    }
    count("media (Spanish)", added);
  }

  for (const [slug, translation] of Object.entries(spanish.articles)) {
    const doc = await findOne(payload, "articles", { slug: { equals: slug } });
    const added =
      !!doc &&
      (await isPublished("articles", doc.id)) &&
      !(await hasSpanish("articles", doc.id, "title"));
    if (added) {
      await payload.update({
        collection: "articles",
        id: doc.id,
        data: {
          title: translation.title,
          description: translation.description,
          tags: translation.tags,
          content: toLexical(editorConfig, readBody("articles", translation.bodyFile), mediaIds),
        },
        ...es,
      });
    }
    count("articles (Spanish)", added);
  }

  for (const [slug, translation] of Object.entries(spanish.projects)) {
    const { docs } = await payload.find({
      collection: "projects",
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const doc = docs[0];
    // Each Spanish field separately: only what's missing is added, so an editor's Spanish stays
    const own =
      doc && (await isPublished("projects", doc.id))
        ? await payload.findByID({
            collection: "projects",
            id: doc.id,
            ...es,
            fallbackLocale: false,
          })
        : undefined;
    const ownAlt = new Map((own?.images ?? []).map((row) => [row.id, row.altText]));
    const fileById = new Map([...mediaIds].map(([file, id]) => [id, file]));
    const images = (doc?.images ?? []).map((row) => ({
      id: row.id,
      image: row.image,
      altText: ownAlt.get(row.id) || translation.altText[fileById.get(row.image as number) ?? ""],
    }));
    const addContent = !!own && !hasRichText(own.content);
    const addAlt = !!own && images.some((row) => row.altText && !ownAlt.get(row.id));
    const added = addContent || addAlt;
    if (doc && added) {
      await payload.update({
        collection: "projects",
        id: doc.id,
        data: {
          // The same rows (by ID), keeping any Spanish alt text, adding the seed's where there's none
          images,
          ...(addContent && {
            content: toLexical(editorConfig, readBody("projects", translation.bodyFile), mediaIds),
          }),
        },
        ...es,
      });
    }
    count("projects (Spanish)", added);
  }

  for (const [englishTitle, title] of Object.entries(spanish.roleTitles)) {
    const doc = await findOne(payload, "experience", { title: { equals: englishTitle } });
    const added =
      !!doc &&
      (await isPublished("experience", doc.id)) &&
      !(await hasSpanish("experience", doc.id, "title"));
    if (added) {
      await payload.update({
        collection: "experience",
        id: doc.id,
        data: { title },
        ...es,
      });
    }
    count("experience (Spanish)", added);
  }

  for (const [englishTitle, translation] of Object.entries(spanish.qualifications)) {
    const doc = await findOne(payload, "qualifications", { title: { equals: englishTitle } });
    const added =
      !!doc &&
      (await isPublished("qualifications", doc.id)) &&
      !(await hasSpanish("qualifications", doc.id, "title"));
    if (added) {
      await payload.update({
        collection: "qualifications",
        id: doc.id,
        data: translation,
        ...es,
      });
    }
    count("qualifications (Spanish)", added);
  }
}

function toLexical(
  editorConfig: SanitizedServerEditorConfig,
  source: string,
  mediaIds: Map<string, number | string>,
) {
  const { markdown, codeHighlights } = prepareMarkdown(source);
  const state = convertMarkdownToLexical({ editorConfig, markdown });
  return splitQuoteParagraphs(
    applyCodeHighlights(
      replaceImagePlaceholders(state, (file) => required(mediaIds, file)),
      codeHighlights,
    ),
  );
}

function readBody(kind: "articles" | "projects", file: string): string {
  return fs.readFileSync(path.join(dataDir, kind, file), "utf8");
}

async function findOne(
  payload: Payload,
  collection: Parameters<Payload["find"]>[0]["collection"],
  where: Parameters<Payload["find"]>[0]["where"],
) {
  const result = await payload.find({
    collection,
    where,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  return result.docs[0];
}

function required<V>(map: Map<string, V>, key: string): V {
  const value = map.get(key);
  if (value === undefined) {
    throw new Error(`Seed data references "${key}", which wasn't created`);
  }
  return value;
}

function count(kind: string, created: boolean): void {
  counts[kind] ??= { created: 0, skipped: 0 };
  counts[kind][created ? "created" : "skipped"] += 1;
}

/** Prints what was created and skipped, and adds it to the GitHub Actions job summary. */
function report(): void {
  const rows = Object.entries(counts).map(
    ([kind, { created, skipped }]) => `| ${kind} | ${created} | ${skipped} |`,
  );
  const table = [
    "| Content | Created | Skipped (already there) |",
    "| --- | --- | --- |",
    ...rows,
  ].join("\n");
  console.log(table);
  if (process.env.GITHUB_STEP_SUMMARY) {
    fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## CMS seed\n\n${table}\n`);
  }
}

/** Whether rich text has anything in it: an emptied editor leaves one empty paragraph */
function hasRichText(value: unknown): boolean {
  const children = (value as { root?: { children?: { type?: string; children?: unknown[] }[] } })
    ?.root?.children;
  return !!children?.some((node) => node.type !== "paragraph" || (node.children?.length ?? 0) > 0);
}
