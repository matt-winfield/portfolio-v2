# Portfolio

This is my personal portfolio website. It is built with [Remix](https://remix.run/), and can be found at [matt-winfield.com](https://www.matt-winfield.com?utm_source=github). Its content (articles, projects, experience, qualifications, skills) is managed in a [Payload CMS](https://payloadcms.com/) on Cloudflare Workers.

## Packages

A pnpm workspace:

| Package                     | What                                                                                                 |
| --------------------------- | ---------------------------------------------------------------------------------------------------- |
| [`site/`](site)             | The Remix site. Deployed as a Docker image                                                           |
| [`cms/`](cms/README.md)     | Payload CMS on Cloudflare Workers (D1 for data, R2 for media), at https://cms.matt-winfield.com      |
| [`infra/`](infra/README.md) | Pulumi: the CMS's D1 database, R2 bucket, secrets and Access app, and the `cms-content` feature flag |

Shared infrastructure (DNS, Cloudflare Access login methods, CI credentials) lives in [matt-winfield/infrastructure](https://github.com/matt-winfield/infrastructure). The plan behind the CMS is [`docs/plans/payload-cms-d1.md`](docs/plans/payload-cms-d1.md).

## Development

```bash
pnpm install
pnpm --filter site dev         # the site, http://localhost:5173
```

The site serves its built-in content unless the `cms-content` flag is on. To work against a local CMS (see [`cms/README.md`](cms/README.md)):

```bash
CMS_URL=http://localhost:3000 FLAG_OVERRIDES=cms-content=true pnpm --filter site dev
```

## Checks

```bash
pnpm check                     # oxlint (warnings fail), oxfmt, typecheck and unit tests, every package
pnpm --filter site test:e2e    # Playwright, with the cms-content flag off and on (mock CMS)
```

One oxlint and one oxfmt config at the root cover every package.

## Content and the `cms-content` flag

The site has two content sources: the content that used to be hardcoded (`site/app/features/content`) and the CMS. The PostHog flag `cms-content` picks one per visitor, on the server. To preview the CMS content on the live site, opt in at [/beta](https://www.matt-winfield.com/beta). Rollout is managed in PostHog; see §9 of the plan.

## Deployment

Merging to `master` runs [`.github/workflows/master.yml`](.github/workflows/master.yml): it applies `infra/`, migrates and deploys the CMS Worker, then builds and pushes the site's Docker image (`site/Dockerfile`, built from the repository root).
