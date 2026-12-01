# Plan: Payload CMS on Cloudflare (Workers + D1 + R2), fully IaC, deployed from GitHub Actions

**Status:** Proposed · **Audience:** the local agent that runs this plan (it has the Cloudflare CLI, `gh`, `pulumi`) · **Repo:** `matt-winfield/portfolio-v2`

## 1. Goal

Move the content that is currently hardcoded in the Remix app into a Payload CMS instance running on Cloudflare:

| Content | Today | After |
|---|---|---|
| Qualifications | `app/features/content/qualifications.ts` | Payload collection `qualifications` |
| Experience (+ `startOfCareer`) | `app/features/content/experience.ts` | Collection `experience` + global `siteSettings.startOfCareer` |
| Blog articles | `app/features/content/articles.ts` + `app/routes/blog+/*.mdx` + one `.tsx` wrapper per post | Collection `articles` (metadata + Lexical rich-text body) |
| Projects | `app/features/content/projects.ts` + `app/features/content/projects/*.mdx` | Collection `projects` (Lexical body, images, technology relations) |
| Technologies | `app/features/content/technologies.ts` | Collection `technologies` (`name` + `iconKey`; the SVG icons stay in the app bundle) |
| Images in `public/images` | Static files | Collection `media`, stored in R2 |

Hard requirements from the brief:

1. Deployment runs in **GitHub Actions**.
2. **Everything is IaC, secrets included.** Anything `wrangler.jsonc` can express goes in `wrangler.jsonc`. Everything else, including the secrets the workflows use, goes in **Pulumi**.
3. Shared credentials (Cloudflare, Pulumi) are **minted once and reused across projects**, not re-created for each repo.
4. The Pulumi code lives in **subfolders of this repo**. Pulumi outputs feed the deploy, so **one PR ships everything** and the only manual setup is a one-time bootstrap that the local agent runs.
5. The CMS-backed content ships **behind a free feature flag**. It starts off for everyone, can be previewed on production by the owner (and by CI tests), and is only switched on for everyone after it has been verified. See §9.

## 2. Architecture

```
                         ┌────────────────────────── Cloudflare account ───────────────────────────┐
 GitHub Actions          │                                                                         │
 ┌───────────────┐ up    │  D1  portfolio-cms ◄──binding D1──┐                                     │
 │ infra/portfolio├──────►  R2  portfolio-cms-media ◄─binding R2─┤ Worker "portfolio-cms"          │
 │ (Pulumi)       │      │                                   │  (Payload 3 + Next.js via OpenNext)│
 └──────┬────────┘       │                                   │  custom domain cms.matt-winfield.com│
        │ outputs        │                                   └──────────────▲──────────────────── │
 ┌──────▼────────┐deploy │                                                  │ REST (public read)  │
 │ cms/ (wrangler)├──────►──────────────────────────────────────────────────┘                     │
 └───────────────┘       └─────────────────────────────────────────────────────────────────────────┘
                                                                            ▲
 Remix site (unchanged hosting: Docker image) ──── loader fetch, cached ─────┘
```

- **CMS:** Payload 3 built from the official `with-cloudflare-d1` template: Next.js on Workers via `@opennextjs/cloudflare`, `@payloadcms/db-d1-sqlite`, and `@payloadcms/storage-r2` for media.
- **Site:** the Remix app keeps its current Docker hosting. Loaders fetch from the Payload REST API (public read access) and cache the results. Moving the site onto Workers is out of scope; see §13.
- **IaC split:**

| Concern | Tool | Why |
|---|---|---|
| Worker script, compatibility date/flags, static assets, D1/R2 **bindings**, custom domain route, non-secret `vars`, observability | `cms/wrangler.jsonc` | This is what wrangler is for, and it matches the brief |
| D1 database, R2 bucket | Pulumi (`infra/portfolio`) | Stateful resources need `protect: true`. The D1 id has to exist *before* `payload migrate` and `wrangler deploy` run. Wrangler auto-provisioning would write ids back into the config, which does not work in CI |
| Worker secrets (`PAYLOAD_SECRET`), admin seed credentials | Generated in Pulumi (`random`), pushed with `wrangler secret bulk` from stack outputs | wrangler.jsonc cannot hold secrets. Pulumi generates them and stores them encrypted |
| CI Cloudflare tokens, Pulumi access token, GitHub environments and secrets | Pulumi (`infra/bootstrap`) | Shared across repos, rotated by Pulumi |
| Cloudflare Access in front of `/admin` (optional) | Pulumi (`infra/portfolio`) | Not expressible in wrangler |
| PostHog feature flag `cms-content` (its definition, not its rollout state) | Pulumi (`infra/portfolio`), PostHog provider | Not a Cloudflare resource. Rollout is changed in the PostHog UI, so Pulumi ignores those fields (§9.4) |
| PostHog personal API key for CI | Pulumi (`infra/bootstrap`), from a config secret | Shared across repos like the other CI credentials |

> **Judgment call to confirm:** D1 and R2 are in Pulumi rather than wrangler auto-provisioning. If the owner wants a strictly "wrangler when possible" split, drop the two resources from Pulumi and use `wrangler d1 create` instead. The reasoning in the table is why Pulumi is the recommendation.

## 3. Repository layout (after the PR)

```
portfolio-v2/
├── app/                              # Remix site (existing). Content now comes from the CMS
│   ├── routes/beta.tsx               # NEW: opt-in/opt-out page for flag previews (§9.3)
│   └── features/
│       ├── flags/                    # NEW: server-side flag evaluation (§9.2)
│       │   ├── flags.server.ts       # posthog-node evaluation, cache, overrides, fail-closed
│       │   └── distinctId.server.ts  # shared distinct id between server and posthog-js
│       └── content/
│           ├── source.server.ts      # NEW: ContentSource interface + flag-based selection
│           ├── staticSource.server.ts# NEW: wraps today's hardcoded data (kept until cleanup)
│           ├── cmsSource.server.ts   # NEW: typed fetch + cache for the Payload REST API
│           └── payload-types.ts      # NEW: generated by Payload (typescript.outputFile), committed
├── cms/                              # NEW: Payload CMS (standalone pnpm package, own lockfile)
│   ├── package.json
│   ├── wrangler.jsonc
│   ├── open-next.config.ts
│   ├── next.config.mjs
│   └── src/
│       ├── payload.config.ts
│       ├── collections/{Users,Media,Technologies,Projects,Articles,Experience,Qualifications}.ts
│       ├── globals/SiteSettings.ts
│       ├── migrations/               # payload migrate:create output, committed
│       └── seed/                     # idempotent import of today's hardcoded content
│           ├── index.ts
│           └── data/                 # copies of the current .ts data and .mdx bodies
├── infra/
│   ├── bootstrap/                    # NEW: Pulumi, run LOCALLY by the agent (shared credentials)
│   │   ├── Pulumi.yaml
│   │   ├── Pulumi.shared.yaml
│   │   └── index.ts
│   └── portfolio/                    # NEW: Pulumi, run in CI (this project's resources)
│       ├── Pulumi.yaml
│       ├── Pulumi.prod.yaml
│       └── index.ts
├── scripts/
│   └── apply-pulumi-outputs.mjs      # NEW: writes stack outputs into cms/wrangler.jsonc in CI
└── .github/workflows/
    ├── master.yml                    # existing: build/test/docker. Gains a CMS_URL build arg
    └── cms.yml                       # NEW: infra preview/up, CMS build/migrate/seed/deploy
```

Decisions:

- **No pnpm workspace.** `cms/` and `infra/*` are standalone packages with their own lockfiles. Payload 3 needs React 19, Next 15+, Node ≥ 20.9 and pnpm ≥ 9. The site is on React 18 and pnpm 8.6.12, and its Dockerfile copies only the root `package.json`. Keeping the packages separate leaves the site's build and Docker image untouched.
- **Types cross the boundary as one generated file.** In `payload.config.ts`, set `typescript.outputFile` to `../app/features/content/payload-types.ts`. The site only uses `import type` from it, so Docker and Vite don't care. CI fails if the file is stale (§8).
- Add `cms/`, `infra/` and `docs/` to `.dockerignore`.

## 4. Prerequisites (the agent checks these before anything else)

| Check | How | If it fails |
|---|---|---|
| `matt-winfield.com` is a zone in the Cloudflare account | `wrangler whoami`, then the CF API `GET /zones?name=matt-winfield.com` | Use `workers_dev: true` and the `*.workers.dev` URL as `CMS_URL`, drop `routes`, and flag it to the owner |
| Workers **Paid** plan ($5/mo) | Account subscriptions API or dashboard | Required: the Payload bundle is larger than the 3 MB free-plan limit. Stop and ask the owner |
| Pulumi Cloud account, logged in locally | `pulumi whoami` | `pulumi login` |
| `gh` authenticated with `repo` + `admin:repo_hook` scopes, owner of the repo | `gh auth status` | `gh auth refresh -s repo` |
| Node ≥ 20.9, pnpm ≥ 9 locally | `node -v`, `pnpm -v` | Install with corepack |
| A Cloudflare token that can **create API tokens** | See §5.1 | Created once (§5.1) |
| A PostHog **personal API key** with `feature_flag:read/write` and `project:read` scopes, for the existing EU project | PostHog → Settings → Personal API keys | Created once by the owner, because PostHog has no API for minting personal keys. Stored as a bootstrap config secret (§5.1) |

GitHub constraint: `matt-winfield` is a **personal account**, and personal accounts have no account-level Actions secrets (only organisations do). §5 gets the same effect with a Pulumi stack that fans a single set of credentials out to every listed repo's `production`/`preview` environments. If the owner later moves repos into an org, the change is mechanical: swap the per-repo resources for `github.ActionsOrganizationSecret` with `selectedRepositoryIds`.

## 5. Phase 1: `infra/bootstrap` (shared credentials, run locally by the agent)

This stack is the **only thing a human or the local agent ever runs by hand**. It is reusable: to give another repo the same credentials, add the repo to `repos` and run `pulumi up`.

### 5.1 One-time root credential

Pulumi's Cloudflare provider needs a token with **User → API Tokens → Edit** to mint the CI tokens. Wrangler's OAuth login cannot create API tokens.

- If the agent's Cloudflare CLI can create tokens, it mints a token named `pulumi-bootstrap-token-minter` with only *API Tokens: Edit*, plus *Account Settings: Read* for permission-group lookup.
- Otherwise the owner creates it once in the dashboard ("Create Additional Tokens" template) and hands it to the agent.
- The agent stores it **only** as an encrypted Pulumi config value: `pulumi config set --secret cloudflare:apiToken <token> -s shared`. It never goes into git or GitHub.
- It does the same with the PostHog personal API key: `pulumi config set --secret bootstrap:posthogApiKey <key> -s shared`. This key can't be rotated by Pulumi. The bootstrap stack outputs a reminder date, and the owner re-issues the key when it expires.

### 5.2 Resources

`Pulumi.yaml`: `name: bootstrap`, `runtime: nodejs`. Packages: `@pulumi/pulumi`, `@pulumi/cloudflare` (v6.x), `@pulumi/github`, `@pulumi/pulumiservice`, `@pulumi/random`, `@pulumiverse/time`.

Config (`Pulumi.shared.yaml`):

```yaml
config:
  cloudflare:apiToken: { secure: ... }       # token minter, from 5.1
  github:owner: matt-winfield                 # github token comes from env GITHUB_TOKEN=$(gh auth token)
  bootstrap:accountId: <cloudflare account id>
  bootstrap:repos:                            # every repo that gets the shared CI credentials
    - portfolio-v2
  bootstrap:rotationDays: 90
```

Resources:

1. **Rotation clock:** `time.Rotating("ci-token-rotation", { rotationDays })`. Its `rotationRfc3339` is a replace trigger on the tokens below, and it also sets their `expiresOn`.
2. **`cloudflare.ApiToken("gha-deployer")`:** the shared deploy token. Look up permission group IDs by name with `cloudflare.getApiTokenPermissionGroupsListOutput` and never hard-code UUIDs. Policies:
   - Account (`com.cloudflare.api.account.<accountId>`): Workers Scripts Edit, D1 Edit, Workers R2 Storage Edit, Account Settings Read, Workers Tail Read, Access: Apps and Policies Edit (only if §6 optional Access is used), Secrets Store Edit (future use).
   - All zones in the account: Zone Read, DNS Edit, Workers Routes Edit (wrangler needs these for `custom_domain` routes).
   - `expiresOn` comes from the rotation clock. Set `replaceOnChanges` / `deleteBeforeReplace: false` so the new token exists before the old one is deleted.
3. **`cloudflare.ApiToken("gha-readonly")`:** the same scopes at *Read* level, for `pulumi preview` on PRs.
4. **`pulumiservice.AccessToken("gha-pulumi")`:** the token CI uses to reach Pulumi Cloud state. Replace it on the same rotation clock. *Upgrade path:* if the owner's Pulumi plan supports OIDC for personal/org tokens, replace this with a `pulumiservice` OIDC issuer trusting `token.actions.githubusercontent.com` (subject `repo:matt-winfield/*`), and have workflows use `pulumi/auth-actions`. Then no Pulumi secret is stored in GitHub at all.
5. **For each repo in `repos`:**
   - `github.RepositoryEnvironment("<repo>-production")`: `environment: production`, `deploymentBranchPolicy: { protectedBranches: true, customBranchPolicies: false }`.
   - `github.RepositoryEnvironment("<repo>-preview")`: `environment: preview`, no branch restriction. PRs from forks still get no secrets, which is GitHub's default.
   - `github.ActionsEnvironmentSecret`, production: `CLOUDFLARE_API_TOKEN` (gha-deployer) and `PULUMI_ACCESS_TOKEN`.
   - `github.ActionsEnvironmentSecret`, preview: `CLOUDFLARE_API_TOKEN` (gha-readonly) and `PULUMI_ACCESS_TOKEN`.
   - `github.ActionsEnvironmentVariable`, both environments: `CLOUDFLARE_ACCOUNT_ID` and `PULUMI_ORG` (the Pulumi org/user name).
   - `github.ActionsEnvironmentSecret`, both environments: `POSTHOG_PERSONAL_API_KEY` (from `bootstrap:posthogApiKey`).
   - `github.ActionsEnvironmentVariable`, both environments: `POSTHOG_HOST` (`https://eu.posthog.com`).
6. **Outputs:** token IDs (not values), the repo list, and the next rotation date.

Sketch (the agent verifies field names against the installed provider versions; Cloudflare v6 uses `policies[].permissionGroups[{id}]` and a `resources` map):

```ts
const cfg = new pulumi.Config("bootstrap");
const accountId = cfg.require("accountId");
const repos = cfg.requireObject<string[]>("repos");
const rotation = new time.Rotating("ci-token-rotation", { rotationDays: cfg.getNumber("rotationDays") ?? 90 });

const groups = cloudflare.getApiTokenPermissionGroupsListOutput({});
const pg = (name: string) => groups.results.apply(r => {
  const g = r.find(x => x.name === name);
  if (!g) throw new Error(`Permission group not found: ${name}`);
  return { id: g.id };
});

const deployer = new cloudflare.ApiToken("gha-deployer", {
  name: "gha-deployer (shared, Pulumi-managed)",
  expiresOn: rotation.rotationRfc3339,
  policies: [
    { effect: "allow",
      permissionGroups: [pg("Workers Scripts Write"), pg("D1 Write"), pg("Workers R2 Storage Write"),
                         pg("Account Settings Read"), pg("Workers Tail Read")],
      resources: { [`com.cloudflare.api.account.${accountId}`]: "*" } },
    { effect: "allow",
      permissionGroups: [pg("Zone Read"), pg("DNS Write"), pg("Workers Routes Write")],
      resources: { [`com.cloudflare.api.account.${accountId}`]: JSON.stringify({ "com.cloudflare.api.account.zone.*": "*" }) } },
  ],
}, { replaceOnChanges: ["expiresOn"], deleteBeforeReplace: false });
// gha-readonly: same shape with *Read groups.
// pulumiservice.AccessToken, then a per-repo loop creating environments, secrets and variables.
```

### 5.3 Agent runbook

```bash
cd infra/bootstrap && pnpm install
pulumi stack init shared            # first time only
pulumi config set bootstrap:accountId <id>
pulumi config set --secret cloudflare:apiToken <minter-token>
pulumi config set --path 'bootstrap:repos[0]' portfolio-v2
GITHUB_TOKEN=$(gh auth token) pulumi up --yes
```

Re-run the same `pulumi up` to **rotate** credentials (whenever the rotation clock has expired, or on a schedule the agent keeps), to **add a repo**, or to **change scopes**. The GitHub secrets update in the same run, so no project ever mints its own tokens.

**Done when:** `gh api repos/matt-winfield/portfolio-v2/environments` lists `production` and `preview`, each environment has the two secrets and two variables, and `pulumi stack output` shows a rotation date about 90 days out.

## 6. Phase 2: `infra/portfolio` (project resources, run in CI)

`Pulumi.yaml`: `name: portfolio`, `runtime: nodejs`, stack `prod`. In CI, the provider authenticates from the `CLOUDFLARE_API_TOKEN` environment variable. Nothing secret is stored in `Pulumi.prod.yaml`.

Config:

```yaml
config:
  portfolio:accountId: <cloudflare account id>   # not secret
  portfolio:cmsHostname: cms.matt-winfield.com
  portfolio:adminEmail: <owner's admin email>      # not committed if the owner prefers; agent sets it with `pulumi config set`
  portfolio:enableAccess: false
  portfolio:posthogProjectId: "<numeric id of the existing EU project>"
  # The PostHog provider authenticates from env POSTHOG_API_KEY / POSTHOG_HOST, which CI maps from the environment secrets
```

Resources:

| Resource | Name (fixed, not auto-named) | Options |
|---|---|---|
| `cloudflare.D1Database` | `portfolio-cms` | `protect: true`. D1 Time Travel provides 30-day point-in-time restore |
| `cloudflare.R2Bucket` | `portfolio-cms-media` (location `WEUR`) | `protect: true` |
| `random.RandomPassword("payload-secret")` | length 48, no special chars | Becomes the Worker secret `PAYLOAD_SECRET` |
| `random.RandomPassword("admin-password")` | length 32 | Used by the seed to create the first admin user |
| *(optional)* `cloudflare.ZeroTrustAccessApplication` + policy on `cms.matt-winfield.com/admin*` | only if `enableAccess` | Adds email-OTP SSO in front of Payload's own login |
| PostHog feature flag `cms-content` | key `cms-content` in the existing PostHog project (`portfolio:posthogProjectId`) | `ignoreChanges` on rollout and filters, `retainOnDelete: true`. See §9.4 |

Fixed names keep `wrangler.jsonc` mostly static. Only `database_id` is injected at deploy time.

Outputs. CI reads these, and nothing else is hand-copied:

```ts
export const d1DatabaseId   = db.id;            // not secret
export const d1DatabaseName = db.name;
export const r2BucketName   = bucket.name;
export const cmsUrl         = `https://${cmsHostname}`;
export const workerSecrets  = pulumi.secret(pulumi.all([payloadSecret.result]).apply(([s]) =>
  JSON.stringify({ PAYLOAD_SECRET: s })));
export const adminEmail     = adminEmailCfg;
export const adminPassword  = pulumi.secret(adminPassword.result);
```

The owner gets the admin password locally with `pulumi stack output adminPassword --show-secrets -s prod` (the agent can fetch it). The password can be changed in Payload afterwards. The seed never overwrites an existing user.

## 7. Phase 3: `cms/` (Payload on Workers, deployed by wrangler)

### 7.1 Scaffold

`pnpm dlx create-payload-app@latest cms -t with-cloudflare-d1`, then:

- Delete the template's example collections. Keep `Users` and `Media`.
- Pin dependency versions and set `"packageManager": "pnpm@<9.x or 10.x>"` and `"engines": { "node": ">=20.9" }`.
- Keep the template's scripts. The ones used here are `build` (`opennextjs-cloudflare build`), `payload migrate`, `generate:types` and `deploy:app` (`opennextjs-cloudflare deploy`).

### 7.2 `cms/wrangler.jsonc`

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "portfolio-cms",
  "main": ".open-next/worker.js",
  "compatibility_date": "2026-11-01",
  "compatibility_flags": ["nodejs_compat", "global_fetch_strictly_public"],
  "assets": { "binding": "ASSETS", "directory": ".open-next/assets" },
  "workers_dev": false,
  "routes": [{ "pattern": "cms.matt-winfield.com", "custom_domain": true }],
  "d1_databases": [{
    "binding": "D1",
    "database_name": "portfolio-cms",
    // Placeholder. CI replaces it with the Pulumi output d1DatabaseId (scripts/apply-pulumi-outputs.mjs).
    // Local dev uses the local D1 emulation, so the placeholder is fine.
    "database_id": "00000000-0000-0000-0000-000000000000"
  }],
  "r2_buckets": [{ "binding": "R2", "bucket_name": "portfolio-cms-media" }],
  "vars": {
    "PAYLOAD_PUBLIC_SERVER_URL": "https://cms.matt-winfield.com",
    "SITE_ORIGIN": "https://www.matt-winfield.com"
  },
  "observability": { "enabled": true }
  // Secrets (PAYLOAD_SECRET) are not here. CI pushes them from Pulumi outputs.
}
```

`scripts/apply-pulumi-outputs.mjs` uses `jsonc-parser`'s `modify`/`applyEdits`, so comments survive. It takes `pulumi stack output --json` on stdin and sets `d1_databases[0].database_id`. As a guard, it also asserts that `database_name` and `bucket_name` match the outputs. It runs only in CI, and the patched file is never committed.

### 7.3 Payload config

- `db: sqliteD1Adapter({ binding: cloudflare.env.D1 })`. Use the template's `getCloudflareContext` / `getPlatformProxy({ remoteBindings: true })` pattern, so `payload migrate` in CI talks to the remote D1.
- `plugins: [r2Storage({ bucket: cloudflare.env.R2, collections: { media: true } })]`.
- `serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL`. Set `cors` and `csrf` to `[SITE_ORIGIN, serverURL]`.
- `typescript: { outputFile: path.resolve(dirname, '../../app/features/content/payload-types.ts') }`.
- Image resizing: keep the template's setting (`sharp` is unavailable on Workers). Store originals, and let the site use Cloudflare Image Resizing or the original files.

### 7.4 Content model

Read access on every content collection is `() => true` (public). Write access requires an authenticated user. Drafts stay off for v1.

| Collection | Fields (→ current source) |
|---|---|
| `technologies` | `name` (text, unique), `iconKey` (select over the keys of the SVG icons in `app/icons`; the site maps the key to the component), `order` (number), `showOnSkillsPage` (checkbox) |
| `projects` | `slug` (unique, indexed), `name`, `codeUrl`, `demoUrl?`, `images` (array of `{ image: upload→media, altText }`), `content` (Lexical), `technologies` (relationship hasMany→technologies, ordered), `order` |
| `articles` | `slug` (unique), `title`, `description?`, `publishedAt`, `updatedAt?` (editorial date, separate from Payload's own `updatedAt`, so name it `lastUpdatedAt`), `tags` (array of text), `image?` (upload→media), `content` (Lexical) |
| `experience` | `title`, `company`, `startDate`, `endDate?`. Default sort `-startDate` |
| `qualifications` | `title`, `institution`, `grade`, `order` |
| `media` | Template default + required `alt` |
| `users` | Template default (auth) |
| Global `siteSettings` | `startOfCareer` (date) |

Lexical editor features: the defaults, plus `BlocksFeature({ blocks: [CodeBlock] })` (the code block with a language select that `@payloadcms/richtext-lexical` ships), `UploadFeature` for inline images, and `HeadingFeature` h2–h4. Linkable headers keep working because the site renderer generates heading IDs.

### 7.5 Migrations

- `pnpm payload migrate:create initial` locally, against local D1. Commit `src/migrations/`.
- CI runs `payload migrate` (with remote bindings) **before** `wrangler deploy`. Every schema change in a later PR ships with its migration. CI fails if `payload migrate:status` reports pending schema drift; see the type-freshness check in §8.

### 7.6 Seed (one-time content import, idempotent)

`cms/src/seed/index.ts` runs with `payload run src/seed/index.ts` in CI after migrate:

1. **Admin user:** if `users` is empty, create `ADMIN_EMAIL` / `ADMIN_PASSWORD`. These are env vars the workflow populates from Pulumi outputs.
2. **Media:** upload each file from `public/images/*` that the content references, keyed by filename. Skip files that already exist.
3. **Technologies, then projects, articles, experience, qualifications:** upsert by natural key (`slug`, `name`, or `title+company/institution`). **Create only. Never update an existing document.** Content edited in the CMS after the first deploy must never be clobbered by a later CI run.
4. **Bodies:** convert MDX to Lexical with `convertMarkdownToLexical({ editorConfig, markdown })` from `@payloadcms/richtext-lexical`. Today's MDX files are plain Markdown plus fenced code, with no custom JSX components. The seed walks the resulting tree and turns `code` nodes into the `Code` block with the fence language. The seed's `data/` folder holds copies of the current `.ts`/`.mdx` files, so the site can delete its originals in the same PR.
5. Write a `siteSettings` value only if none exists.

The seed logs every created or skipped item, and the job summary prints the counts.

## 8. Phase 4: site changes (`app/`)

The site keeps **two content sources side by side** until the flag is fully rolled out (§9). The hardcoded content is **not** deleted in this PR.

1. **`source.server.ts`:** a `ContentSource` interface (`getArticles`, `getArticle(slug)`, `getProjects`, `getExperience`, `getQualifications`, `getTechnologies`, `getSiteSettings`), plus view-model types that both sources return. Routes only see these types, never Payload's or the static ones.
   - `getContentSource(request)` returns `{ source, flags, headers }`. It evaluates `cms-content` (§9.2) and picks `cmsSource` or `staticSource`.
   - Fail-safe: if the flag is on but a CMS call throws (and no stale cache exists), fall back to `staticSource` for that request, log the error, and capture a PostHog `cms_fetch_failed` event.
2. **`staticSource.server.ts`:** adapts today's `articles.ts`, `projects.ts`, `experience.ts`, `qualifications.ts` and `technologies.ts` to the interface. Article and project bodies are the existing MDX components, exposed through a `slug → lazy MDX component` map.
3. **`cmsSource.server.ts`:** a small typed client using the generated `payload-types.ts`.
   - `CMS_URL` comes from `process.env.CMS_URL` and defaults to `https://cms.matt-winfield.com`. Hosting therefore needs no change, though `master.yml` also passes it as a Docker build arg/env for clarity.
   - Each function is `fetch(`${CMS_URL}/api/<collection>?depth=1&limit=100&sort=...`)`, mapped to the view-model types.
   - Cache in memory with a 60 s TTL. If the fetch fails and a cached copy exists, serve it stale.
4. **Routes:** move content reads from module imports into loaders that call `getContentSource(request)`:
   - `about.tsx`: experience, qualifications and `startOfCareer`. Dates arrive as ISO strings; parse them in the component.
   - `projects_.tsx`, `skills.tsx` and `blog_.tsx`.
   - Blog: replace the per-post `.tsx` and `.mdx` routes with a single `blog+/$slug.tsx`. Flat routes would otherwise let the static post files shadow the CMS. The loader returns either `{ kind: 'mdx', slug }` (the component renders the lazy MDX body from the static map) or `{ kind: 'cms', content }`. It returns 404 when the slug isn't in the active source, and the existing e2e test for that case must still pass. Move the MDX files to `app/features/content/articles/*.mdx` next to the project MDX.
   - **Caching:** while the flag exists, the HTML depends on the visitor, so loaders and documents return `Cache-Control: private, max-age=60` and `Vary: Cookie`. Never use `public`, because a shared cache would serve one visitor's variant to everyone. Switch to `public, max-age=60, stale-while-revalidate=600` in the cleanup PR (§9.6).
5. **Rich text rendering (CMS source):** use `RichText` from `@payloadcms/richtext-lexical/react` with JSX converters that reuse the existing `mdxComponents` (headings with anchors, links, images).
   - Code blocks: highlight them in the **loader** with `shiki` (already a dependency) using the theme that `rehype-pretty-code` uses today, so `syntax-highlighting.css` keeps working. Return the HTML for each block alongside the Lexical JSON.
   - Risk: the `@payloadcms/richtext-lexical/react` peer range may require React 19. If it does, write a ~100-line Lexical-JSON-to-React renderer in `app/components/richText.tsx` instead. Lexical's node schema is stable and only these node types are used.
6. **Technology icons:** an `iconKey → component` map used by both sources.
7. **Tests:**
   - Unit tests run every route loader against **both** sources (mock `cmsSource` with fixtures, real `staticSource`) and assert the same view-model shape.
   - A **parity test** (`app/features/content/parity.test.ts`) feeds CMS fixtures produced from the seed data through `cmsSource`'s mappers, and asserts that the titles, slugs, dates, ordering and technology lists equal `staticSource`'s. This catches seed or mapping mistakes before anyone previews.
   - e2e (`e2e/blog.spec.ts` imports `articles`): run the suite **twice** with Playwright projects `flag-off` and `flag-on`, using the `FLAG_OVERRIDES` env (§9.2), against a mock CMS (`msw` or a tiny local server started by Playwright `webServer`). That way CI e2e never depends on production PostHog or the production CMS.
8. **CI guard:** in `cms.yml`, run `pnpm --dir cms generate:types` and then `git diff --exit-code app/features/content/payload-types.ts`.

## 9. Phase 5: feature flag rollout (PostHog)

### 9.1 Choice: PostHog feature flags

| Option | Free? | Why / why not |
|---|---|---|
| **PostHog feature flags** (chosen) | Yes. The free tier includes 1M flag requests/month, far above this site's traffic | **Already integrated**: `app/entry.client.tsx` initialises posthog-js against the EU project through the `ph.matt-winfield.com` proxy. No new vendor or account. Server-side SDK (`posthog-node`), person-property targeting, percentage rollouts, a kill switch, and flag exposure tagged on analytics events (so CMS and static variants can be compared). There's a Terraform provider usable from Pulumi |
| GrowthBook Cloud (free tier) / Flagsmith (free tier) / Unleash OSS | Yes, with caps or self-hosting | Another vendor or another thing to host, for no extra benefit here |
| Env var / hand-rolled cookie flag | Yes | No percentage rollout, no audit trail, and switching needs a redeploy |

### 9.2 Server-side evaluation (`app/features/flags/`)

Content is chosen in Remix **loaders**, so the flag has to be evaluated on the server.

- **Distinct id (`distinctId.server.ts`):**
  - Read the distinct id from posthog-js's existing cookie (`ph_<projectKey>_posthog`, JSON `distinct_id`).
  - If it's absent (first visit), generate a UUIDv7, set it in a first-party cookie `ph_did` (1 year, `SameSite=Lax`), and return it.
  - Pass it to the client through root loader data, then call `posthog.init(..., { bootstrap: { distinctID, featureFlags } })` in `entry.client.tsx`. Server and client then agree on the id and the flag values, nothing flickers, and pageviews carry `$feature/cms-content`.
- **Evaluation (`flags.server.ts`):**
  - `posthog-node` with the **public project key** that the client already uses (`phc_…`, not a secret) and host `https://ph.matt-winfield.com` (or `https://eu.i.posthog.com`).
  - Use **remote evaluation**: `getAllFlags(distinctId, { personProperties })`. Local evaluation would need a secret feature-flags key on the Docker host, which isn't IaC-managed. Remote evaluation needs no secret at all.
  - Cache the result in memory per distinct id for 60 s, so request volume stays far inside the free tier.
  - Timeout 1.5 s. On any error or timeout, **fail closed**: `cms-content = false`, which serves the static content.
  - Person property overrides: if the `ff_beta` cookie (§9.3) contains `cms-content`, pass `personProperties: { beta_cms_content: true }`. The release condition then matches immediately, without waiting for person-property ingestion.
  - `FLAG_OVERRIDES` env (e.g. `cms-content=true`) short-circuits PostHog completely. It's for e2e and local dev only, and is ignored when `NODE_ENV === 'production'` unless `ALLOW_FLAG_OVERRIDES=1` is also set (never set in prod).
  - Also expose `isFlagEnabled(request, 'cms-content')` for future flags.

### 9.3 Previewing on production: the `/beta` page

`app/routes/beta.tsx` is unlinked from the nav and marked `noindex`. It lists the flags available to preview:

- "Enable CMS content preview" sets the cookie `ff_beta=cms-content` (30 days) and calls `posthog.setPersonProperties({ beta_cms_content: true })`. It then redirects to `/`.
- "Disable" clears the cookie and sets the property to `false`.
- The page shows the **currently evaluated** value of every flag, plus the source being served ("Content source: CMS / static"), so it's obvious what you're looking at.
- A small fixed badge ("CMS preview") appears on every page while `cms-content` is on for that visitor, but only during the rollout phase where it is on for opted-in users and not everyone. Drive this with a second, internal flag payload or a loader boolean; drop it in the cleanup PR.

Opting in only works while the flag's **beta release condition** exists in PostHog. Removing that condition turns previews off for everyone. Opting in exposes nothing private, since the CMS content is public anyway.

### 9.4 The flag as IaC (`infra/portfolio`)

Use the **PostHog Terraform provider** (`PostHog/posthog`) through Pulumi's any-Terraform-provider bridge: `pulumi package add terraform-provider PostHog/posthog`, which generates a local SDK under `infra/portfolio/sdks/posthog` and is committed. Create `posthog.FeatureFlag("cms-content")`:

- `key: cms-content`, `name: "Serve site content from Payload CMS"`, `active: true`.
- Initial filters:
  - group 1: person property `beta_cms_content` = `true` → **100%**.
  - group 2: no conditions → **0%**.
- `ignoreChanges: ["filters", "active", "rolloutPercentage"]`. **Rollout is changed in the PostHog UI.** Pulumi creates the flag and owns its key and description, but never reverts a rollout.
- `retainOnDelete: true`, so removing the resource in the cleanup PR doesn't hard-delete the flag's history. Archive it in PostHog instead.
- CI maps `POSTHOG_PERSONAL_API_KEY` to the provider's env (`POSTHOG_API_KEY`) and sets `POSTHOG_HOST` to `https://eu.posthog.com`.
- **Fallback:** if the provider's resource schema doesn't fit (e.g. a missing field), implement a ~60-line `pulumi.dynamic.Resource` against the PostHog REST API (`POST/PATCH /api/projects/:id/feature_flags/`) with the same create-only semantics for filters.

### 9.5 Rollout procedure

| Stage | Flag state (PostHog UI) | Who sees CMS content | Exit criteria |
|---|---|---|---|
| 0. Merge PR | beta condition 100%, everyone 0% (from IaC) | Nobody unless opted in | `cms-deploy` and the site deploy are green |
| 1. Owner preview | unchanged | Owner (after visiting `/beta`) | Verification checklist below passes on production |
| 2. Optional canary | everyone → 10–25% | A random slice of visitors (sticky per distinct id) | 2–3 days with no `cms_fetch_failed` events, no rise in 404s or errors in PostHog, and no visible difference in pageview/bounce metrics between `$feature/cms-content` variants |
| 3. Full rollout | everyone → 100% | Everyone | One week stable |
| 4. Cleanup PR | — | Everyone (no flag) | See §9.6 |

**Kill switch:** at any stage, set "everyone" to 0% (or toggle the flag off) in PostHog. It takes effect within the 60 s cache TTL, with no deploy needed.

**Verification checklist** (owner, or the local agent with Playwright using a `ff_beta` cookie against production):

- [ ] `/about`: the experience list, dates, "years of experience" and qualifications match the flag-off page.
- [ ] `/projects`: all 5 projects with images (served from R2), technology icons, code/demo links, and bodies.
- [ ] `/skills`: the technology list matches.
- [ ] `/blog`: both articles, in the same order, with tags and dates. Each article renders headings with anchors, syntax-highlighted code blocks and the cover image.
- [ ] An unknown slug gives a 404 page.
- [ ] Edit a qualification in `/admin`, and the change shows on `/about` within about 60 s while opted in, and **does not** show while opted out.
- [ ] Create a draft-free test article in the CMS: it appears on `/blog` only when opted in. Delete it afterwards.
- [ ] The agent's screenshot diff of flag-off vs flag-on for each page shows no unexpected changes.

### 9.6 Cleanup PR (after stage 3)

- Delete `staticSource.server.ts`, the hardcoded `articles.ts`, `projects.ts`, `experience.ts` and `qualifications.ts`, the MDX bodies, the MDX Vite plugin (if nothing else uses it), `public/images/*` (now in R2), the `/beta` badge and the `cms-content` checks. Keep the `/beta` page and the flags module for future flags.
- Switch caching to `public, max-age=60, stale-while-revalidate=600`.
- Delete the `posthog.FeatureFlag("cms-content")` resource (`retainOnDelete` keeps it in PostHog), and archive the flag in PostHog.
- Drop the `flag-off` e2e project and the parity test.

## 10. Phase 6: GitHub Actions (`.github/workflows/cms.yml`)

Triggers: `pull_request` and `push` to `master`, with path filters `cms/**`, `infra/portfolio/**`, `scripts/**`, `.github/workflows/cms.yml`, `app/features/content/payload-types.ts`. The first deploy is the merge of this PR, so the filters match.

```yaml
name: CMS
on:
  push:      { branches: [master], paths: [cms/**, infra/portfolio/**, scripts/**, .github/workflows/cms.yml] }
  pull_request: { branches: [master], paths: [cms/**, infra/portfolio/**, scripts/**, .github/workflows/cms.yml, app/features/content/payload-types.ts] }
# The site's own checks (typecheck, unit tests incl. parity, e2e in flag-off and flag-on projects) live in master.yml.
concurrency: { group: cms-${{ github.ref }}, cancel-in-progress: false }   # never cancel a running pulumi up / deploy

jobs:
  infra-preview:
    if: github.event_name == 'pull_request'
    environment: preview
    runs-on: ubuntu-latest
    permissions: { contents: read, pull-requests: write }
    env:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}     # read-only token
      PULUMI_ACCESS_TOKEN:  ${{ secrets.PULUMI_ACCESS_TOKEN }}
      POSTHOG_API_KEY:      ${{ secrets.POSTHOG_PERSONAL_API_KEY }}  # PostHog provider, for the flag resource
      POSTHOG_HOST:         ${{ vars.POSTHOG_HOST }}
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm, cache-dependency-path: infra/portfolio/pnpm-lock.yaml }
      - run: pnpm --dir infra/portfolio install --frozen-lockfile
      - uses: pulumi/actions@v6
        with: { command: preview, work-dir: infra/portfolio, stack-name: "${{ vars.PULUMI_ORG }}/portfolio/prod", comment-on-pr: true }

  cms-check:                     # build + typecheck + types-fresh, no secrets needed
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm, cache-dependency-path: cms/pnpm-lock.yaml }
      - run: pnpm --dir cms install --frozen-lockfile
      - run: pnpm --dir cms generate:types && git diff --exit-code app/features/content/payload-types.ts
      - run: pnpm --dir cms typecheck && pnpm --dir cms lint
      - run: pnpm --dir cms build          # opennextjs-cloudflare build, verifies the worker bundles

  infra-up:
    if: github.event_name == 'push'
    needs: cms-check
    environment: production
    runs-on: ubuntu-latest
    outputs:
      d1DatabaseId: ${{ steps.up.outputs.d1DatabaseId }}
      cmsUrl:       ${{ steps.up.outputs.cmsUrl }}
    env:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
      PULUMI_ACCESS_TOKEN:  ${{ secrets.PULUMI_ACCESS_TOKEN }}
      POSTHOG_API_KEY:      ${{ secrets.POSTHOG_PERSONAL_API_KEY }}
      POSTHOG_HOST:         ${{ vars.POSTHOG_HOST }}
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: pnpm --dir infra/portfolio install --frozen-lockfile
      - id: up
        uses: pulumi/actions@v6
        with: { command: up, work-dir: infra/portfolio, stack-name: "${{ vars.PULUMI_ORG }}/portfolio/prod" }
        # pulumi/actions exposes non-secret stack outputs as step outputs. Secret outputs are masked and not passed between jobs.

  cms-deploy:
    needs: infra-up
    environment: production
    runs-on: ubuntu-latest
    env:
      CLOUDFLARE_API_TOKEN:  ${{ secrets.CLOUDFLARE_API_TOKEN }}
      CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
      PULUMI_ACCESS_TOKEN:   ${{ secrets.PULUMI_ACCESS_TOKEN }}
      STACK: ${{ vars.PULUMI_ORG }}/portfolio/prod
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm, cache-dependency-path: cms/pnpm-lock.yaml }
      - uses: pulumi/actions@v6          # installs the CLI only
      - run: pnpm --dir cms install --frozen-lockfile
      - name: Inject Pulumi outputs into wrangler.jsonc
        run: pulumi stack output --json -s "$STACK" --cwd infra/portfolio | node scripts/apply-pulumi-outputs.mjs cms/wrangler.jsonc
      - name: Migrate D1
        working-directory: cms
        run: NODE_ENV=production PAYLOAD_SECRET=ignore pnpm payload migrate
      - name: Build
        run: pnpm --dir cms build
      - name: Deploy worker
        working-directory: cms
        run: pnpm exec opennextjs-cloudflare deploy
      - name: Push worker secrets from Pulumi
        working-directory: cms
        run: |
          pulumi stack output workerSecrets --show-secrets -s "$STACK" --cwd ../infra/portfolio \
            | pnpm exec wrangler secret bulk
      - name: Seed (create-only, idempotent)
        working-directory: cms
        run: |
          export ADMIN_EMAIL=$(pulumi stack output adminEmail -s "$STACK" --cwd ../infra/portfolio)
          export ADMIN_PASSWORD=$(pulumi stack output adminPassword --show-secrets -s "$STACK" --cwd ../infra/portfolio)
          echo "::add-mask::$ADMIN_PASSWORD"
          NODE_ENV=production pnpm payload run src/seed/index.ts
      - name: Smoke test
        run: curl -fsS "${{ needs.infra-up.outputs.cmsUrl }}/api/articles?limit=1" | jq -e '.totalDocs >= 1'
```

Notes for the implementer:

- **Secret ordering.** On the very first deploy the Worker exists briefly without `PAYLOAD_SECRET`, between the deploy and secrets steps. Do one of two things. Either check whether the pinned wrangler supports `wrangler deploy --secrets-file`, and if so write the secrets JSON to a `mktemp` file, deploy with it, and delete the file. Or keep the order above, which is only a problem in the seconds before the first deploy finishes, because later deploys inherit existing secrets.
- `PAYLOAD_SECRET` is needed at migrate and seed time only for signing. The template uses `ignore` for migrate. The seed, run via the Local API, also runs fine with `PAYLOAD_SECRET` from the stack output; export it in that step if Payload complains.
- **Site ordering in `master.yml`.** The Docker job doesn't need to wait for the CMS, because the site defaults `CMS_URL` and tolerates a stale cache. On the *first* merge, though, the new site image would go live before the CMS has content. Add `workflow_run` or merge the jobs, so the Docker push job `needs: cms-deploy` whenever both workflows ran. Simplest: move the existing `push_to_registry` job into a combined workflow, or give `cms-deploy` a `workflow_call` and have `master.yml` call it first.
- **`master.yml` additions:** add an `e2e` job that runs `pnpm test:e2e` with both Playwright projects (`flag-off` and `flag-on`, via `FLAG_OVERRIDES` and `ALLOW_FLAG_OVERRIDES=1`, which is set only in that CI job) against the mock CMS. Add `posthog-node` to the site's dependencies. Nothing PostHog-related is secret on the site side.
- Pin action versions to SHAs, consistent with any repo policy.
- The existing `DOCKER_USERNAME`/`DOCKER_TOKEN` secrets are out of scope. A follow-up can move them into `infra/bootstrap` too, as a `github.ActionsEnvironmentSecret` sourced from a Pulumi config secret.

## 11. Execution order for the local agent

| # | Step | Where | Exit criteria |
|---|---|---|---|
| 0 | Prerequisite checks (§4) | local | All pass, or the owner has been asked about any that fail |
| 1 | Create `infra/bootstrap` and run `pulumi up -s shared` (§5) | local | GitHub `production`/`preview` environments populated |
| 2 | Branch `feat/payload-cms`. Scaffold `cms/` and the collections, then `migrate:create` | local | `pnpm --dir cms dev` works against local D1 and the admin UI loads |
| 3 | Write the seed. Run it locally against local D1 | local | All current content is visible in the local admin, code blocks render |
| 4 | Create `infra/portfolio` and run `pulumi stack init prod` plus config (non-secret only). Add the PostHog Terraform provider SDK (§9.4). `pulumi preview` locally with the deployer token and PostHog key from the env | local | Preview shows D1, R2, 2× RandomPassword and the `cms-content` flag. **Do not `up` locally**: CI owns this stack |
| 5 | Site changes (§8) and flag plumbing (§9.2–9.3) against the local CMS (`CMS_URL=http://localhost:3000`) | local | `pnpm typecheck` and `pnpm test` (including parity) pass, and e2e passes in both `flag-off` and `flag-on`. Flag-off pages are pixel-identical to `master`. Flag-on pages match visually (compare screenshots) |
| 6 | Workflows (§10), `.dockerignore`, `scripts/apply-pulumi-outputs.mjs`, README section | local | `actionlint` clean |
| 7 | Open **one PR**. Check `infra-preview` comment and `cms-check` are green | GitHub | Owner reviews |
| 8 | Merge, and watch `infra-up` → `cms-deploy` → site deploy | GitHub | Smoke test passes. https://cms.matt-winfield.com/admin login works with the Pulumi-generated password. The live site is **unchanged** for normal visitors (flag off) |
| 9 | Preview: opt in at `/beta` (Playwright with an `ff_beta` cookie) and run the §9.5 verification checklist on production | local | Checklist passes. Report the screenshots to the owner |
| 10 | Hand over: tell the owner how to get the admin password (`pulumi stack output adminPassword --show-secrets -s prod`) and to change it, and how to preview at `/beta` and roll out in PostHog (§9.5) | local | — |
| 11 | **Owner** ramps the flag in PostHog (stages 2–3) | PostHog UI | One week at 100% with no `cms_fetch_failed` events |
| 12 | Cleanup PR (§9.6) | GitHub | Flag removed, static content and `public/images/*` deleted |

Manual human touchpoints, in total: possibly creating the token-minter token (§5.1) if the CLI can't, creating the PostHog personal API key, confirming the Workers Paid plan, reviewing and merging the PR, changing the admin password, and changing the flag rollout in PostHog.

## 12. Rollback and operations

- **Content (fastest):** turn the `cms-content` flag to 0% / off in PostHog. Every visitor is back on the static content within about 60 s, without a deploy. This works until the cleanup PR (§9.6) lands.
- **Worker:** `wrangler rollback` (or the dashboard's Deployments tab) restores the previous version instantly.
- **D1:** use Time Travel, `wrangler d1 time-travel restore portfolio-cms --timestamp <iso>`. Run it before any risky migration and record the bookmark in the job log. As an extra step, make `cms-deploy` run `wrangler d1 time-travel info portfolio-cms` before migrating and print the bookmark.
- **Site:** if the CMS is down, the in-memory cache serves stale content. While the flag exists, a CMS failure with no cache falls back to the static content (§8.1). After the cleanup PR, a cold start with the CMS down makes pages error, which is acceptable for v1; see §13 for hardening.
- **PostHog down:** flag evaluation fails closed (static content). After the cleanup PR, PostHog is no longer on the content path at all.
- **Credential rotation:** the agent re-runs `infra/bootstrap` `pulumi up`. Tokens are created before the old ones are deleted, so CI never sees a gap.
- **Destroying:** `protect: true` on D1 and R2 means `pulumi destroy` refuses until protection is removed on purpose.

## 13. Out of scope / future

- Moving the Remix site to Workers (it could then bind D1 or call the CMS by service binding, with no public API hop). That would retire Docker Hub and the `DOCKER_*` secrets.
- Draft/preview mode for articles (Payload drafts plus a signed preview route on the site).
- An on-publish cache purge: a Payload `afterChange` hook that calls a site revalidation endpoint, instead of the 60 s TTL.
- A dedicated `infra` repo for `infra/bootstrap` once more than a few repos depend on it. The code moves unchanged.
- Pulumi OIDC instead of a stored `PULUMI_ACCESS_TOKEN` (§5.2 item 4).

## 14. Open questions for the owner

1. Is `matt-winfield.com` on Cloudflare, and is `cms.matt-winfield.com` an acceptable hostname?
2. Is the Workers Paid plan OK? Payload needs it.
3. Should D1 and R2 be in Pulumi (recommended) or provisioned by wrangler (§2 judgment call)?
4. Should Cloudflare Access go in front of `/admin` (`enableAccess`)?
5. Is a canary stage (§9.5 stage 2) wanted, or should the flag go straight from owner preview to 100%?
6. Should the token deployer be scoped to the whole account (so it can be shared across projects, as in this plan) or to specific zones and resources (safer, but less reusable)?
