My personal site (`site/`, TanStack Start on Cloudflare Workers) and the Payload CMS its content comes from (`cms/`), with their Cloudflare and PostHog resources in Pulumi (`infra/`).

## Checks

- `scripts/check.sh` has the checks a change must pass: lint, format, typecheck, unit tests, and that the Payload types are current. CI, the pre-push hook and, in cloud sessions, a Stop hook all run it, so a failure there isn't something to work around. Don't skip the pre-push hook with `--no-verify`; if it can't run, fix the cause or tell the user.
- CI also builds both Workers, keeps the site Worker under its 2.5 MiB gzipped budget (Workers Free allows 3 MiB), and runs the end-to-end tests. Run `pnpm --filter site test:e2e` (Playwright, against a mock CMS) when a change affects pages.
- After changing a CMS collection or global, run `pnpm generate:types` in `cms/` and commit `site/src/features/content/payload-types.ts`, because the site reads content through those types.

## Changes

- Deploys happen from `main` in CI (`.github/workflows/main.yml`), so don't deploy, run `pulumi up` or seed the CMS by hand.
- DNS, Cloudflare Access login methods and CI credentials live in `matt-winfield/infrastructure`, not here.
- Open every PR as a draft, and keep it a draft until review comments are addressed: fix what holds up and reply with the reason to the rest. Only then mark it ready for review.
- Commit subjects are plain English sentences, not Conventional Commits.
- Don't read or write `.env` or `.dev.vars` files, because they hold real keys (`.claude/settings.json` denies it too). Ask the user to set secret values.
