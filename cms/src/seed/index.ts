import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import config from '@payload-config';
import {
    convertMarkdownToLexical,
    editorConfigFactory,
    type SanitizedServerEditorConfig,
} from '@payloadcms/richtext-lexical';
import { getPayload, type Payload } from 'payload';

import {
    articles,
    experience,
    projects,
    qualifications,
    startOfCareer,
    technologies,
} from './data/content';
import { editor } from '../fields/richText';
import { prepareMarkdown, replaceImagePlaceholders } from './markdown';

/**
 * One-time import of the content that used to be hardcoded in the site. Create-only and
 * idempotent: each document is matched by a natural key and skipped if it already exists, so edits
 * made in the CMS are never overwritten. Runs in CI after `payload migrate` (with remote bindings),
 * or locally against local D1 with `pnpm seed`.
 */

const dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(dirname, 'data');
/** The site's public/images, where the original images live */
const imagesDir = path.resolve(dirname, '../../../public/images');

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
    } catch (error) {
        // Validation errors keep their details (which field, why) in `data`
        const details = (error as { data?: unknown }).data;
        console.error(error, details ? JSON.stringify(details, null, 2) : '');
        report();
        process.exit(1);
    }

    report();
    process.exit(0);
}

/** Uploads every image the content references. Returns file name → media ID. */
async function seedMedia(
    payload: Payload,
): Promise<Map<string, number | string>> {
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
        const { imageFiles } = prepareMarkdown(
            readBody('articles', article.bodyFile),
        );
        for (const file of imageFiles) {
            files.set(file, files.get(file) ?? file);
        }
    }

    const ids = new Map<string, number | string>();
    for (const [file, alt] of files) {
        const existing = await findOne(payload, 'media', {
            filename: { equals: file },
        });
        if (existing) {
            ids.set(file, existing.id);
            count('media', false);
            continue;
        }
        const created = await payload.create({
            collection: 'media',
            data: { alt },
            filePath: path.join(imagesDir, file),
            overrideAccess: true,
        });
        ids.set(file, created.id);
        count('media', true);
    }
    return ids;
}

/** Returns technology name → ID. */
async function seedTechnologies(
    payload: Payload,
): Promise<Map<string, number | string>> {
    const ids = new Map<string, number | string>();
    for (const [order, technology] of technologies.entries()) {
        const existing = await findOne(payload, 'technologies', {
            name: { equals: technology.name },
        });
        if (existing) {
            ids.set(technology.name, existing.id);
            count('technologies', false);
            continue;
        }
        const created = await payload.create({
            collection: 'technologies',
            data: {
                name: technology.name,
                iconKeys: technology.iconKeys as never,
                showOnSkillsPage: true,
                order,
            },
            overrideAccess: true,
        });
        ids.set(technology.name, created.id);
        count('technologies', true);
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
            await findOne(payload, 'projects', {
                slug: { equals: project.slug },
            })
        ) {
            count('projects', false);
            continue;
        }
        await payload.create({
            collection: 'projects',
            data: {
                slug: project.slug,
                name: project.name,
                codeUrl: project.codeUrl,
                demoUrl: project.demoUrl,
                images: project.images.map((image) => ({
                    image: required(mediaIds, image.file) as number,
                    altText: image.altText,
                })),
                content: toLexical(
                    editorConfig,
                    readBody('projects', project.bodyFile),
                    mediaIds,
                ),
                technologies: project.technologies.map(
                    (name) => required(technologyIds, name) as number,
                ),
                order,
            },
            overrideAccess: true,
        });
        count('projects', true);
    }
}

async function seedArticles(
    payload: Payload,
    editorConfig: SanitizedServerEditorConfig,
    mediaIds: Map<string, number | string>,
): Promise<void> {
    for (const article of articles) {
        if (
            await findOne(payload, 'articles', {
                slug: { equals: article.slug },
            })
        ) {
            count('articles', false);
            continue;
        }
        await payload.create({
            collection: 'articles',
            data: {
                slug: article.slug,
                title: article.title,
                description: article.description,
                publishedAt: article.publishedAt,
                lastUpdatedAt: article.lastUpdatedAt,
                tags: article.tags,
                image: article.image
                    ? (required(mediaIds, article.image) as number)
                    : undefined,
                content: toLexical(
                    editorConfig,
                    readBody('articles', article.bodyFile),
                    mediaIds,
                ),
            },
            overrideAccess: true,
        });
        count('articles', true);
    }
}

async function seedExperience(payload: Payload): Promise<void> {
    for (const role of experience) {
        const existing = await findOne(payload, 'experience', {
            and: [
                { title: { equals: role.title } },
                { company: { equals: role.company } },
            ],
        });
        if (existing) {
            count('experience', false);
            continue;
        }
        await payload.create({
            collection: 'experience',
            data: role,
            overrideAccess: true,
        });
        count('experience', true);
    }
}

async function seedQualifications(payload: Payload): Promise<void> {
    for (const [order, qualification] of qualifications.entries()) {
        const existing = await findOne(payload, 'qualifications', {
            and: [
                { title: { equals: qualification.title } },
                { institution: { equals: qualification.institution } },
            ],
        });
        if (existing) {
            count('qualifications', false);
            continue;
        }
        await payload.create({
            collection: 'qualifications',
            data: { ...qualification, order },
            overrideAccess: true,
        });
        count('qualifications', true);
    }
}

async function seedSiteSettings(payload: Payload): Promise<void> {
    const settings = await payload.findGlobal({
        slug: 'site-settings',
        overrideAccess: true,
    });
    if (settings.startOfCareer) {
        count('site-settings', false);
        return;
    }
    await payload.updateGlobal({
        slug: 'site-settings',
        data: { startOfCareer },
        overrideAccess: true,
    });
    count('site-settings', true);
}

function toLexical(
    editorConfig: SanitizedServerEditorConfig,
    source: string,
    mediaIds: Map<string, number | string>,
) {
    const { markdown } = prepareMarkdown(source);
    const state = convertMarkdownToLexical({ editorConfig, markdown });
    return replaceImagePlaceholders(state, (file) => required(mediaIds, file));
}

function readBody(kind: 'articles' | 'projects', file: string): string {
    return fs.readFileSync(path.join(dataDir, kind, file), 'utf8');
}

async function findOne(
    payload: Payload,
    collection: Parameters<Payload['find']>[0]['collection'],
    where: Parameters<Payload['find']>[0]['where'],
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
    counts[kind][created ? 'created' : 'skipped'] += 1;
}

/** Prints what was created and skipped, and adds it to the GitHub Actions job summary. */
function report(): void {
    const rows = Object.entries(counts).map(
        ([kind, { created, skipped }]) =>
            `| ${kind} | ${created} | ${skipped} |`,
    );
    const table = [
        '| Content | Created | Skipped (already there) |',
        '| --- | --- | --- |',
        ...rows,
    ].join('\n');
    console.log(table);
    if (process.env.GITHUB_STEP_SUMMARY) {
        fs.appendFileSync(
            process.env.GITHUB_STEP_SUMMARY,
            `## CMS seed\n\n${table}\n`,
        );
    }
}
