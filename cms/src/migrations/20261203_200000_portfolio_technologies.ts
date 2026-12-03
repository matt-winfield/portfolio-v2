import type { MigrateDownArgs, MigrateUpArgs } from "@payloadcms/db-d1-sqlite";

/**
 * Content, not schema: adds the technologies behind the rewritten portfolio (Cloudflare, Payload
 * CMS, Pulumi, Vitest) and links them, with GitHub Actions, to the Digital Portfolio project. Also
 * gives TanStack Start its own icon. Idempotent, and it skips anything that doesn't exist yet (a
 * fresh database, where the seed runs after migrations). A technology that already exists keeps its
 * ID and order but gets the icons and skills page setting below.
 */

const projectSlug = "portfolio";

const newTechnologies = [
  { name: "Cloudflare", iconKeys: ["cloudflare"], showOnSkillsPage: true },
  { name: "Payload CMS", iconKeys: ["payloadcms"], showOnSkillsPage: true },
  { name: "Pulumi", iconKeys: ["pulumi"], showOnSkillsPage: true },
  { name: "Vitest", iconKeys: ["vitest"], showOnSkillsPage: false },
];

/** Existing technologies to link to the project as well */
const existingTechnologies = ["GitHub Actions"];

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  // The canonical spelling first: if both exist, renaming the old one would clash with it. An
  // old-spelling row left beside the canonical one is left for an editor to remove
  const tanstack =
    (await findTechnology(payload, req, ["TanStack Start"])) ??
    (await findTechnology(payload, req, ["Tanstack Start"]));
  if (tanstack) {
    await payload.update({
      collection: "technologies",
      id: tanstack.id,
      data: { name: "TanStack Start", iconKeys: ["tanstack"] },
      req,
    });
  }

  const last = await payload.find({
    collection: "technologies",
    sort: "-order",
    limit: 1,
    depth: 0,
    req,
  });
  let order = (last.docs[0]?.order ?? -1) + 1;

  const ids: (number | string)[] = [];
  for (const technology of newTechnologies) {
    const existing = await findTechnology(payload, req, [technology.name]);
    if (existing) {
      await payload.update({
        collection: "technologies",
        id: existing.id,
        data: { iconKeys: technology.iconKeys, showOnSkillsPage: technology.showOnSkillsPage },
        req,
      });
      ids.push(existing.id);
      continue;
    }
    const created = await payload.create({
      collection: "technologies",
      data: { ...technology, order: order++ },
      req,
    });
    ids.push(created.id);
  }
  for (const name of existingTechnologies) {
    const existing = await findTechnology(payload, req, [name]);
    if (existing) ids.push(existing.id);
  }

  const project = await findProject(payload, req);
  if (!project) return;
  const linked = (project.technologies ?? []).map((technology) =>
    typeof technology === "object" ? technology.id : technology,
  );
  const toLink = ids.filter((id) => !linked.includes(id as number));
  if (toLink.length === 0) return;
  await payload.update({
    collection: "projects",
    id: project.id,
    data: { technologies: [...linked, ...toLink] as number[] },
    req,
  });
}

/**
 * Deliberately does nothing. `up` can't tell afterwards which technologies and links it added and
 * which already existed (an editor may have added Cloudflare first), so undoing it could delete or
 * unlink content it didn't create. Revert in the admin instead; running `up` again is safe.
 */
export async function down(_args: MigrateDownArgs): Promise<void> {}

type Payload = MigrateUpArgs["payload"];
type Req = MigrateUpArgs["req"];

async function findTechnology(payload: Payload, req: Req, names: string[]) {
  const result = await payload.find({
    collection: "technologies",
    where: { name: { in: names } },
    limit: 1,
    depth: 0,
    req,
  });
  return result.docs[0];
}

async function findProject(payload: Payload, req: Req) {
  const result = await payload.find({
    collection: "projects",
    where: { slug: { equals: projectSlug } },
    limit: 1,
    depth: 0,
    req,
  });
  return result.docs[0];
}
