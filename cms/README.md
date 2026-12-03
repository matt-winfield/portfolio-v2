# Portfolio CMS

[Payload CMS](https://payloadcms.com/) for the portfolio site's content (articles, projects, technologies, experience, qualifications), running on Cloudflare Workers with D1 for data and R2 for media. Based on Payload's `with-cloudflare-d1` template, built with [OpenNext](https://opennext.js.org/cloudflare).

- Admin: https://cms.matt-winfield.com/admin (behind Cloudflare Access, sign in with GitHub)
- REST API: https://cms.matt-winfield.com/api/<collection> (public read; the site uses it)

The plan this implements is [`docs/plans/payload-cms-d1.md`](../docs/plans/payload-cms-d1.md).

## Where things are

| Path                           | What                                                                                   |
| ------------------------------ | -------------------------------------------------------------------------------------- |
| `src/payload.config.ts`        | Payload config: collections, D1 and R2 bindings, generated types location              |
| `src/collections/`             | Collections. Content is public to read and needs a signed-in user to change            |
| `src/globals/SiteSettings.ts`  | `startOfCareer`                                                                        |
| `src/fields/richText.ts`       | The rich text editor (headings, uploads, code blocks and their languages)              |
| `src/auth/cloudflareAccess.ts` | Signs users in from the Cloudflare Access JWT. There are no passwords                  |
| `src/migrations/`              | Database migrations, run by CI before every deploy                                     |
| `src/seed/`                    | One-time, create-only import of the content that used to be hardcoded in the site      |
| `wrangler.jsonc`               | The Worker: bindings, custom domain, vars. IDs and Access settings are filled in by CI |

Generated types are written to the site's [`site/src/features/content/payload-types.ts`](../site/src/features/content/payload-types.ts), so the site can import them. CI fails if they're out of date.

## Local development

```bash
cp .env.example .env
pnpm install
pnpm payload migrate     # local D1 (in .wrangler/state)
pnpm seed                # import the site's original content
pnpm dev                 # http://localhost:3000/admin, signed in as dev@example.com
```

Locally, D1 and R2 are emulated by wrangler and `PAYLOAD_DEV_AUTH=true` signs you in as a dev user, since there's no Cloudflare Access in front.

## Scripts

| Script                               | What                                                                           |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `pnpm dev`                           | Next.js dev server                                                             |
| `pnpm build`                         | `next build` only. OpenNext calls this itself, so it must never call OpenNext  |
| `pnpm build:worker`                  | OpenNext build: `.open-next/worker.js` and assets                              |
| `pnpm run deploy`                    | Build and deploy the Worker (CI does this, see `.github/workflows/master.yml`) |
| `pnpm check`                         | Typecheck, oxlint (warnings fail), oxfmt, unit tests                           |
| `pnpm generate:types`                | Regenerate Cloudflare env types and the Payload types in the site's tree       |
| `pnpm payload migrate:create <name>` | New migration after a schema change. Commit it with the change                 |

## Schema changes

1. Change the collection.
2. `pnpm payload migrate:create <name>` and `pnpm generate:types`.
3. Commit the collection, the migration and the regenerated types together. CI migrates D1 before deploying the new Worker.

## Deploying

Merging to `master` runs `.github/workflows/master.yml`: Pulumi creates or updates the D1 database, R2 bucket, secrets and Access app (`infra/`), then CI migrates D1, builds and deploys the Worker, uploads its secrets and runs the seed.

The Worker runs on the Workers Free plan (10 ms CPU per request). If it hits the CPU limit, see §11 of the plan for when and how to upgrade.
