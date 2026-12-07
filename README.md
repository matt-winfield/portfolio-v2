# Portfolio

This is my personal portfolio website. It is built with [TanStack Start](https://tanstack.com/start) on Cloudflare Workers, and can be found at [matt-winfield.com](https://www.matt-winfield.com?utm_source=github). Its content (articles, projects, experience, qualifications, skills) is managed in a [Payload CMS](https://payloadcms.com/) on Cloudflare Workers.

## Packages

A pnpm workspace:

| Package                     | What                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| [`site/`](site/README.md)   | The site: TanStack Start on Cloudflare Workers, at https://www.matt-winfield.com                |
| [`cms/`](cms/README.md)     | Payload CMS on Cloudflare Workers (D1 for data, R2 for media), at https://cms.matt-winfield.com |
| [`infra/`](infra/README.md) | Pulumi: the CMS's D1 database, R2 bucket, secrets and Access app, and any PostHog feature flags |

Shared infrastructure (DNS, Cloudflare Access login methods, CI credentials) lives in [matt-winfield/infrastructure](https://github.com/matt-winfield/infrastructure). The plan behind the CMS is [`docs/plans/payload-cms-d1.md`](docs/plans/payload-cms-d1.md).

## Development

```bash
pnpm install
pnpm --filter site dev         # the site, http://localhost:5173
```

The site's content comes from the CMS. To work against a local CMS, see [`site/README.md`](site/README.md#against-a-local-cms).

## Checks

```bash
pnpm check                     # oxlint (warnings fail), oxfmt, typecheck and unit tests, every package
pnpm --filter site test:e2e    # Playwright, against a mock CMS
```

One oxlint and one oxfmt config at the root cover every package.

## Content

All the site's content (articles, projects, experience, qualifications, technologies) comes from the CMS ([`cms/`](cms/README.md)); `site/src/features/content` reads it. The content that used to be hardcoded in the site was imported by the CMS's seed (`cms/src/seed`).

## Deployment

Pull requests are checked by [`.github/workflows/pr.yml`](.github/workflows/pr.yml): lint, format, typecheck, unit tests, builds, Worker size budgets, e2e tests and a Pulumi preview.

Merging to `master` runs [`.github/workflows/master.yml`](.github/workflows/master.yml): it applies `infra/`, migrates, deploys and seeds the CMS Worker, then deploys the site Worker. Both Workers own their hostnames as custom domains in their `wrangler.jsonc`, so Wrangler creates their DNS records and certificates.
