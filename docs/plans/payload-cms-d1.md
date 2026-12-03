# Plan: Payload CMS on Cloudflare (Workers + D1 + R2), fully IaC, deployed from GitHub Actions

**Status:** Proposed
**Audience:** the local agent that runs this plan. It has the Cloudflare CLI `cf` (generated from the full Cloudflare API, so it can mint tokens), `gh` and `pulumi`, and is logged in to Pulumi org `matt-winfield-org`.
**Repos:** `matt-winfield/portfolio-v2` (this repo) and `matt-winfield/infrastructure` (shared infrastructure, private)

> This repo is public. Keep account IDs, zone IDs, emails and anything else private out of it. Those values live in `infrastructure`, or are read at deploy time from Pulumi stack outputs.

## Implementation notes (where the build differs from this plan)

The plan below is kept as written. Where the implementation differs:

- **Repo layout:** this repo is a pnpm workspace, against §3.2's "no workspace" decision. The site moved to `site/`, alongside `cms/` and `infra/`, with one lockfile and **one oxlint and one oxfmt config at the root** for every package.
- **The site is TanStack Start on Cloudflare Workers, and the VPS is retired.** Remix, Docker and Docker Hub are gone. The site Worker (`site/wrangler.jsonc`) owns `www.matt-winfield.com` and the bare domain as custom domains, redirects the bare domain to `www` itself, calls the CMS through a service binding, and proxies PostHog (`/ingest`) and Plausible (`/pl`) on its own domain. The VPS's DNS records, Caddy and Portainer are removed in matt-winfield/infrastructure, and meal-thyme moved to a custom domain so nothing relies on the wildcard record.
- **CI:** `.github/workflows/pr.yml` checks pull requests; `.github/workflows/master.yml` only deploys (infra, CMS, then site). The CMS Worker is deployed with `--secrets-file`, so its secrets go up in the same version, with no window without `PAYLOAD_SECRET`.
- **CMS build scripts:** `build` is `next build` and `build:worker` is `opennextjs-cloudflare build`. OpenNext calls the package's own `build` script, so `build` must never call OpenNext; doing so recursed until the machine ran out of memory.
- **Remote bindings:** the committed `cms/wrangler.jsonc` has no `"remote": true`; OpenNext's build would otherwise need a Cloudflare token. CI's deploy job marks the D1 and R2 bindings remote, through `infra/scripts/apply-outputs-to-wrangler.ts`, before migrating, seeding and building, with `PAYLOAD_REMOTE_BINDINGS=true` for the payload CLI.
- **ci-credentials:** the CI Cloudflare tokens are **account-owned** (`cloudflare.AccountToken`), like the existing infrastructure token. The minter is a **user** token with _Account API Tokens Write/Read_ and _Account Settings Read_, created with `npx cf user tokens create`. Permission groups are looked up by name _and_ scope, since some names exist at both account and zone level. The Pulumi token is an organization token with the Member role (`pulumiTokenKind: personal` falls back to a personal token).
- **Content fidelity:** the CMS keeps everything the MDX had, and both sources render pixel-identically:
  - `h1` headings are allowed in the editor.
  - `tsx` is its own code language.
  - Code blocks have a _Highlight lines_ field: the code's lines, clicked (or shift-clicked for a range) to highlight them. It stores line numbers, which the site turns into rehype-pretty-code's line highlights.
  - Quote paragraph breaks are kept.
  - Image alt text comes from the Markdown.
- **Flags for first-time visitors:** a global request middleware gives every visitor a distinct ID before anything evaluates flags (posthog-js's cookie, else the site's `ph_distinct_id` cookie, else a new one, set as `ph_distinct_id`), and evaluates the flags once per request. posthog-js is bootstrapped with the same ID and flags, so a first visit and every later one get the same, sticky bucket.
- **No fallback:** if the CMS fails, a flag-on visitor sees an error page; the site never silently serves the built-in content instead. CMS errors show in the site Worker's analytics and logs, which replace the `cms_fetch_failed` event in §11.
- **Local dev sign-in:** `PAYLOAD_DEV_AUTH=true` signs you in as `dev@example.com`. Payload's password login is off everywhere, so the database schema is the same locally and in production.

## 1. Goal

Move the content that is currently hardcoded in the Remix app into a Payload CMS instance running on Cloudflare:

| Content                        | Today                                                                                       | After                                                                                |
| ------------------------------ | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Qualifications                 | `app/features/content/qualifications.ts`                                                    | Payload collection `qualifications`                                                  |
| Experience (+ `startOfCareer`) | `app/features/content/experience.ts`                                                        | Collection `experience` + global `siteSettings.startOfCareer`                        |
| Blog articles                  | `app/features/content/articles.ts` + `app/routes/blog+/*.mdx` + one `.tsx` wrapper per post | Collection `articles` (metadata + Lexical rich-text body)                            |
| Projects                       | `app/features/content/projects.ts` + `app/features/content/projects/*.mdx`                  | Collection `projects` (Lexical body, images, technology relations)                   |
| Technologies                   | `app/features/content/technologies.ts`                                                      | Collection `technologies` (`name` + `iconKey`; the SVG icons stay in the app bundle) |
| Images in `public/images`      | Static files                                                                                | Collection `media`, stored in R2                                                     |

Requirements:

1. Deployment runs in **GitHub Actions**.
2. **Everything is IaC, secrets included.** Anything `wrangler.jsonc` can express goes in `wrangler.jsonc`. Everything else goes in **Pulumi**.
3. **Repo-specific infrastructure lives in this repo** (`infra/`). **Shared infrastructure lives in `matt-winfield/infrastructure`.** That covers cross-repo CI credentials, the zone, and the Access login methods.
4. Shared CI credentials (Cloudflare, Pulumi, PostHog) are **minted once and reused across repos**, by a Pulumi project in `infrastructure`.
5. After a one-time PR to `infrastructure`, **one PR in this repo ships everything**. Pulumi outputs feed the deploy, so nothing is copied by hand.
6. **Start on the Workers Free plan.** Upgrading to Workers Paid ($5/month) is the fallback if the free-plan CPU limit causes problems (§11).
7. **CMS sign-in is SSO with GitHub** (Cloudflare Access). Payload has no passwords of its own.
8. The CMS-backed content ships **behind a free feature flag** (PostHog). It starts off for everyone, can be previewed on production, and is enabled for everyone only after it has been verified (§9).

## 2. Architecture

```
GitHub ── OAuth ──► Cloudflare Access (matt-winfield.cloudflareaccess.com)
                         │  guards cms.matt-winfield.com/admin*
                         ▼
 ┌──────────────── Cloudflare account ──────────────────────────────────────────┐
 │  Worker "portfolio-cms" (Payload 3 + Next.js via OpenNext, Workers Free plan) │
 │    ├─ binding D1 ─► D1 portfolio-cms                                          │
 │    └─ binding R2 ─► R2 portfolio-cms-media                                    │
 │  custom domain cms.matt-winfield.com                                          │
 └───────────────────────────────▲──────────────────────────────────────────────┘
                                 │ REST (public read), cached
 Remix site (unchanged hosting: Docker Swarm on the VPS, see infrastructure/docker-stack.yml)
     └─ server-side flag check ─► PostHog (EU) ─ flag "cms-content"
```

- **CMS:** Payload 3 from the official `with-cloudflare-d1` template: Next.js on Workers via `@opennextjs/cloudflare`, `@payloadcms/db-d1-sqlite`, and `@payloadcms/storage-r2`.
- **Free plan fit (checked 2026-12-01):** Cloudflare dropped the compressed size limits (3 MB Free, 10 MB Paid) on 2026-09-04. Every plan now has a 64 MiB uncompressed limit. The template built here measures 16.2 MB uncompressed (3.76 MB compressed), so it fits. The remaining Free-plan risk is the **10 ms CPU per request** limit; §11 covers how it's checked and what happens if it fails.
- **Site:** the Remix app keeps its Docker hosting. Its loaders fetch from the Payload REST API, with caching and a fallback to the hardcoded content while the flag exists.

### Who owns what

| Concern                                                                                                                                           | Where                                                                                                | Why                                                                                                                                  |
| ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Worker script, compatibility date and flags, static assets, D1 and R2 **bindings**, custom domain, non-secret `vars`, observability               | `portfolio-v2/cms/wrangler.jsonc`                                                                    | wrangler can express all of these                                                                                                    |
| D1 database and R2 bucket                                                                                                                         | `portfolio-v2/infra` (Pulumi)                                                                        | Stateful resources need `protect`. The D1 id must exist before `payload migrate` and `wrangler deploy` run                           |
| `PAYLOAD_SECRET`                                                                                                                                  | `portfolio-v2/infra`: generated with `random`, pushed with `wrangler secret bulk` from stack outputs | wrangler.jsonc can't hold secrets                                                                                                    |
| Access application for `cms.matt-winfield.com/admin`                                                                                              | `portfolio-v2/infra`                                                                                 | Specific to this repo. Reuses the shared login methods and policy through a `StackReference`                                         |
| PostHog flag `cms-content`                                                                                                                        | `portfolio-v2/infra`                                                                                 | Specific to this repo. Rollout is changed in the PostHog UI (§9.4)                                                                   |
| GitHub login method (Access IdP) for the account                                                                                                  | `infrastructure/cloudflare` (existing project `cloudflare-dns`)                                      | Account-wide, sits next to the existing one-time-PIN IdP, group and policy in `src/access.ts`                                        |
| Zone, DNS, zone settings                                                                                                                          | `infrastructure/cloudflare` (unchanged)                                                              | Already managed there. The Worker's custom domain record is owned by wrangler, which matches that README's "What isn't managed here" |
| CI credentials (Cloudflare API tokens, Pulumi token, PostHog key) and the GitHub environments, secrets and variables they go into, for every repo | `infrastructure/ci-credentials` (**new** Pulumi project)                                             | Shared across repos and managed in one place                                                                                         |

## 3. Repository layouts

### 3.1 `matt-winfield/infrastructure` (one PR, merged first)

```
infrastructure/
├── cloudflare/                       # existing project "cloudflare-dns"
│   ├── index.ts                      # + exports access outputs (§5.2)
│   └── src/access.ts                 # + GitHub IdP (§5.2)
├── ci-credentials/                   # NEW Pulumi project "ci-credentials" (§5.1)
│   ├── README.md
│   ├── Pulumi.yaml
│   ├── Pulumi.prod.yaml              # repos list and non-secret settings. Secrets are encrypted config
│   ├── package.json                  # same toolchain as cloudflare/: pnpm, oxlint, oxfmt, `pnpm check`
│   ├── tsconfig.json  .oxlintrc.json  .gitignore  pnpm-workspace.yaml
│   ├── index.ts                      # wires modules, exports summary outputs (ids and dates only)
│   └── src/
│       ├── config.ts                 # account id (reuse the value in cloudflare/src/config.ts), stack config
│       ├── permission-groups.ts      # name → id lookup for Cloudflare token permission groups
│       ├── cloudflare-tokens.ts      # the deploy and read-only API tokens
│       ├── pulumi-token.ts           # Pulumi Cloud token for CI
│       ├── posthog.ts                # PostHog personal API key (config secret, passed through)
│       └── github.ts                 # per-repo environments, secrets and variables
└── .github/workflows/ci-credentials.yml   # `pnpm check` only on PRs (§5.1.5)
```

The name `ci-credentials` describes what the project does: it mints and distributes the credentials that CI workflows use.

### 3.2 `matt-winfield/portfolio-v2` (this repo)

```
portfolio-v2/
├── app/                                  # Remix site (existing)
│   ├── routes/beta.tsx                   # NEW: flag preview opt-in (§9.3)
│   └── features/
│       ├── flags/                        # NEW: server-side flag evaluation (§9.2)
│       │   ├── flags.server.ts
│       │   └── distinctId.server.ts
│       └── content/
│           ├── source.server.ts          # NEW: ContentSource interface + flag-based choice
│           ├── staticSource.server.ts    # NEW: wraps today's hardcoded data (until cleanup)
│           ├── cmsSource.server.ts       # NEW: typed REST client + cache
│           └── payload-types.ts          # NEW: generated by Payload, committed
├── cms/                                  # NEW: Payload CMS (standalone pnpm package)
│   ├── package.json  wrangler.jsonc  open-next.config.ts  next.config.ts
│   └── src/
│       ├── payload.config.ts
│       ├── auth/cloudflareAccess.ts      # Access JWT auth strategy (§7.4)
│       ├── collections/  globals/  migrations/
│       └── seed/                         # one-time, create-only import of today's content
├── infra/                                # NEW: Pulumi project "portfolio" (§6)
│   ├── README.md
│   ├── Pulumi.yaml  Pulumi.prod.yaml
│   ├── package.json  tsconfig.json  .oxlintrc.json  .gitignore  pnpm-workspace.yaml
│   ├── index.ts                          # wires modules, declares every stack output
│   ├── sdks/posthog/                     # generated by `pulumi package add terraform-provider`, committed
│   ├── scripts/
│   │   └── apply-outputs-to-wrangler.ts  # writes stack outputs into cms/wrangler.jsonc in CI
│   └── src/
│       ├── config.ts                     # stack config + names shared with wrangler.jsonc
│       ├── shared.ts                     # StackReference to infrastructure's cloudflare-dns stack
│       ├── database.ts                   # D1
│       ├── storage.ts                    # R2
│       ├── secrets.ts                    # PAYLOAD_SECRET
│       ├── access.ts                     # Access app for /admin
│       └── feature-flags.ts              # PostHog flag cms-content
└── .github/workflows/
    ├── master.yml                        # existing: build/test/docker. Gains e2e + CMS ordering
    └── cms.yml                           # NEW: infra preview/up, CMS check/migrate/seed/deploy
```

Conventions, copied from `infrastructure/cloudflare` so both repos read the same:

- TypeScript and pnpm. Package scripts are `check` (`tsc` + `oxlint --deny-warnings` + `oxfmt --check`), `preview` and `up`.
- **One `createX()` function per module**, each returning its resources. `index.ts` only wires modules together and declares outputs.
- Each resource has a comment saying what it's for, and stateful resources are `protect`ed.
- Resource names are stable kebab-case logical names (`d1-portfolio-cms`, `r2-portfolio-cms-media`, `access-app-portfolio-cms`).
- Pin `@pulumi/*` versions to the ones `infrastructure/cloudflare/package.json` uses. Pin GitHub Actions to the SHAs its workflow uses.
- Stack names: `matt-winfield-org/portfolio/prod` here and `matt-winfield-org/ci-credentials/prod` there.

Other decisions:

- **No pnpm workspace across the site, `cms/` and `infra/`.** Each is a standalone package with its own lockfile. Payload needs React 19, Next 16 and Node ≥ 20.9. The site is on React 18 and pnpm 8, and its Dockerfile copies only the root `package.json`.
  - Payload's template declares `engines.pnpm: ^9 || ^10 || ^11`. Use pnpm 11 in `cms/`, or relax the constraint if Payload has moved on.
- **Types cross the boundary as one generated file:** Payload's `typescript.outputFile` is `../app/features/content/payload-types.ts`, and the site uses it through `import type` only.
- Add `cms/`, `infra/` and `docs/` to `.dockerignore`.

## 4. Prerequisites

The agent checks these first. Facts already confirmed from `infrastructure`: `matt-winfield.com` is a Cloudflare zone, and Access is already set up with team domain `matt-winfield.cloudflareaccess.com`, a one-time-PIN IdP, the "Internal Access" group and the "Allow internal users" policy.

| Check                                                                                                                 | Who          | Notes                                                                                                                                                                                                                                                                                                                                                                                                                    |
| --------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Pulumi logged in to `matt-winfield-org`                                                                               | agent        | `pulumi whoami -v`                                                                                                                                                                                                                                                                                                                                                                                                       |
| `gh` authenticated as the owner, with `repo` scope                                                                    | agent        | Used locally by `ci-credentials` to write GitHub environments and secrets                                                                                                                                                                                                                                                                                                                                                |
| A Cloudflare token that can **create API tokens** (`User → API Tokens: Edit`, plus `Account Settings: Read`)          | agent        | The agent mints this with the **Cloudflare CLI (`cf`)**, not wrangler. `cf` is generated from the whole Cloudflare API, so it can call the token-creation endpoint (`POST /user/tokens`); check `cf --help` for the exact command. Name the token `ci-credentials-token-minter`, with **no expiry**. It is stored only as an encrypted `ci-credentials` config secret (`pulumi config set --secret cloudflare:apiToken`) |
| A **GitHub OAuth App** for Access: callback `https://matt-winfield.cloudflareaccess.com/cdn-cgi/access/callback`      | owner, once  | GitHub has no API for creating OAuth Apps. The client ID and secret go into `cloudflare-dns` stack config (§5.2)                                                                                                                                                                                                                                                                                                         |
| A **PostHog personal API key** with `feature_flag:read/write` and `project:read`, for the existing EU project         | owner, once  | PostHog has no API for minting personal keys. Stored as an encrypted `ci-credentials` config secret                                                                                                                                                                                                                                                                                                                      |
| The owner's GitHub account's verified primary email is in `internalUsers` (`infrastructure/cloudflare/src/access.ts`) | agent checks | The Access policy matches on email, so GitHub login only works if that email is listed                                                                                                                                                                                                                                                                                                                                   |
| Node 24 and pnpm locally                                                                                              | agent        | Same versions as the `infrastructure` workflow                                                                                                                                                                                                                                                                                                                                                                           |

There is **no** Workers Paid prerequisite.

## 5. Phase 1: `matt-winfield/infrastructure` changes (one PR, merged before the portfolio PR)

### 5.1 New project `ci-credentials`

**Purpose:** mint the credentials that CI workflows across repos need and write them into each repo's GitHub environments. Adding a repo means adding it to the config list and applying. No project ever mints its own tokens.

#### 5.1.1 Config (`Pulumi.prod.yaml`)

```yaml
config:
  cloudflare:apiToken: { secure: ... } # token minter (§4)
  github:owner: matt-winfield # GitHub provider token comes from env GITHUB_TOKEN=$(gh auth token)
  ci-credentials:posthogPersonalApiKey: { secure: ... }
  ci-credentials:repos:
    - name: portfolio-v2
      secretScope: environments # production: deploy token. preview: read-only token
      credentials: [cloudflare, pulumi, posthog]
    - name: infrastructure # existing IaC repo. Its workflow reads repository-level secrets
      secretScope: repository
      credentials: [pulumi] # its Cloudflare token stays as it is for now (see §5.1.6)
```

Every repo that runs Pulumi in CI goes in this list with at least `pulumi`. Adding a future IaC repo means adding one entry and running `pnpm run up`.

The account ID comes from `src/config.ts`, the same literal as `infrastructure/cloudflare/src/config.ts`. It's fine in that private repo.

#### 5.1.2 Resources, one module each

- **No expiry, no rotation.** Every credential this project creates or passes through has no expiry date. Deploys to these repos are sporadic, so anything that depends on regular runs to refresh credentials would eventually leave CI broken. The trade-off is that a leaked token stays valid until someone revokes it. That's limited by:
  - least-privilege scopes, and the read-only token for PR previews;
  - production secrets only being available to `master` through the GitHub environment;
  - a one-command revoke-and-replace: `pulumi up --replace <token URN>` in `ci-credentials/` creates a new token, rewrites the GitHub secrets, and deletes the old token.
- **`permission-groups.ts`:** look up permission group IDs by name with `cloudflare.getApiTokenPermissionGroupsListOutput`, and throw if a name is missing. UUIDs are never hard-coded.
- **`cloudflare-tokens.ts`:**
  - `cloudflare.ApiToken("cf-token-ci-deploy")` is the shared deploy token. Policies:
    - On the account: Workers Scripts Write, D1 Write, Workers R2 Storage Write, Account Settings Read, Account Analytics Read (for the CPU check in §11), Workers Tail Read, Access: Apps and Policies Write.
    - On all zones in the account: Zone Read, DNS Write, Workers Routes Write.
    - No `expiresOn`. Set `deleteBeforeReplace: false`, so a replacement (e.g. after a scope change or a manual revoke) creates the new token before the old one is deleted.
  - `cloudflare.ApiToken("cf-token-ci-readonly")` has the same scopes at Read level, for `pulumi preview` on PRs.
- **`pulumi-token.ts`:** **one** shared CI token for every IaC repo, with no expiry.
  - Prefer `pulumiservice.OrgAccessToken("pulumi-token-ci", { organizationName: "matt-winfield-org", name: "ci (all IaC repos, Pulumi: infrastructure/ci-credentials)" })`. An org token can only reach `matt-winfield-org` stacks and isn't tied to the owner's personal account.
  - If the org's Pulumi plan doesn't offer org tokens, fall back to `pulumiservice.AccessToken`. That's a personal token, which can reach everything the owner can.
  - _Upgrade path:_ Pulumi OIDC trust for `token.actions.githubusercontent.com`, used from workflows through `pulumi/auth-actions`. Then no Pulumi secret is stored in GitHub at all.
- **`posthog.ts`:** passes `ci-credentials:posthogPersonalApiKey` through. The owner creates the key with no expiry.
- **`github.ts`:** for each entry in `repos`, writing only the credentials that entry lists:
  - `secretScope: repository`: `github.ActionsSecret` / `github.ActionsVariable` at repository level. Use this for repos whose workflows read `secrets.X` with no `environment:`, like `infrastructure`.
  - `secretScope: environments`:
    - `github.RepositoryEnvironment("<repo>-production")` limited to protected branches (`deploymentBranchPolicy: { protectedBranches: true, customBranchPolicies: false }`).
    - `github.RepositoryEnvironment("<repo>-preview")` with no branch restriction. Fork PRs still get no secrets, which is GitHub's default.
    - `github.ActionsEnvironmentSecret` (one secret per environment):
      - `CLOUDFLARE_API_TOKEN`: the deploy token in production, the read-only token in preview.
      - `PULUMI_ACCESS_TOKEN`.
      - `POSTHOG_PERSONAL_API_KEY`.
    - `github.ActionsEnvironmentVariable`: `CLOUDFLARE_ACCOUNT_ID`, `PULUMI_ORG=matt-winfield-org`, `POSTHOG_HOST=https://eu.posthog.com`.

Personal GitHub accounts have no account-level Actions secrets; only organisations do. Fanning the same credentials out to each listed repo gives the same result. If the repos ever move into a GitHub org, swap these resources for `github.ActionsOrganizationSecret` with `selectedRepositoryIds`.

#### 5.1.3 Outputs

Token IDs (never values) and the repo list.

#### 5.1.4 Sketch

The agent verifies field names against the pinned provider versions.

```ts
// src/cloudflare-tokens.ts
export function createCloudflareTokens() {
  // no expiry, see above
  const account = `com.cloudflare.api.account.${accountId}`;
  const allZones = JSON.stringify({ "com.cloudflare.api.account.zone.*": "*" });

  const token = (name: string, accountGroups: string[], zoneGroups: string[]) =>
    new cloudflare.ApiToken(
      name,
      {
        name: `${name} (Pulumi: infrastructure/ci-credentials)`,
        policies: [
          {
            effect: "allow",
            permissionGroups: accountGroups.map(permissionGroup),
            resources: { [account]: "*" },
          },
          {
            effect: "allow",
            permissionGroups: zoneGroups.map(permissionGroup),
            resources: { [account]: allZones },
          },
        ],
      },
      { deleteBeforeReplace: false },
    );

  return {
    deploy: token(
      "cf-token-ci-deploy",
      [
        "Workers Scripts Write",
        "D1 Write",
        "Workers R2 Storage Write",
        "Account Settings Read",
        "Account Analytics Read",
        "Workers Tail Read",
        "Access: Apps and Policies Write",
      ],
      ["Zone Read", "DNS Write", "Workers Routes Write"],
    ),
    readonly: token(
      "cf-token-ci-readonly",
      [
        "Workers Scripts Read",
        "D1 Read",
        "Workers R2 Storage Read",
        "Account Settings Read",
        "Access: Apps and Policies Read",
      ],
      ["Zone Read", "DNS Read", "Workers Routes Read"],
    ),
  };
}
```

#### 5.1.5 Where it runs

`infrastructure/cloudflare` is applied by CI on merge. `ci-credentials` is the exception: **the agent applies it locally** with `pnpm run up`. Its inputs are root credentials: the token minter can create a token with any permission, and the `gh` token can write secrets into any listed repo. Those stay on the owner's machine rather than in GitHub.

- CI runs only `pnpm check` on PRs that touch `ci-credentials/`, since a preview would need the root credentials.
- With no expiry, it only needs applying when something changes: adding a repo, changing scopes, or revoking a token. There's nothing to schedule.

#### 5.1.6 Migrating `infrastructure`'s existing Pulumi token

Today `infrastructure` has a hand-made `PULUMI_ACCESS_TOKEN` **repository secret** (see `cloudflare/README.md`). GitHub secrets can't be read back, so it isn't copied; the shared token replaces it.

1. The first `pnpm run up` writes the shared token into `infrastructure`'s `PULUMI_ACCESS_TOKEN` repository secret, overwriting the hand-made value. GitHub's API replaces an existing secret of the same name.
2. Check that the Cloudflare workflow still works: `gh workflow run cloudflare.yml --repo matt-winfield/infrastructure`, then `gh run watch`. The preview and `up` should show no changes.
3. The owner deletes the old token in Pulumi Cloud (Settings → Access tokens). It's the one not named `ci (all IaC repos, …)`, and its "last used" date stops changing after step 1.
4. Update `cloudflare/README.md`'s Credentials table: `PULUMI_ACCESS_TOKEN` is now managed by `ci-credentials`.

Optional later: do the same for `infrastructure`'s `CLOUDFLARE_API_TOKEN` (`infrastructure-ci-pulumi-cloudflare`). Add a third Cloudflare token in `cloudflare-tokens.ts` with exactly the scopes listed in that README, add `cloudflare` to the repo's `credentials`, and delete the old token in the Cloudflare dashboard. Then every CI credential in every repo comes from `ci-credentials`.

### 5.2 `cloudflare/` (project `cloudflare-dns`): GitHub login method and outputs

In `src/access.ts`:

- Add `createGithubIdentityProvider()`: `cloudflare.ZeroTrustAccessIdentityProvider("access-idp-github", { accountId, type: "github", name: "GitHub", config: { clientId, clientSecret } })` with `protect: true`.
  - `clientId` and `clientSecret` come from new stack config: `cloudflare-dns:githubOauthClientId` (plain) and `cloudflare-dns:githubOauthClientSecret` (secure).
  - That README's rule is that no _API_ credentials go in stack config. An IdP client secret is resource configuration, encrypted in state, and fine there. Document the distinction in that README.
- Return the IdPs and the "Allow internal users" policy from `createAccess()`.

In `index.ts`, export the values consumers need:

```ts
export const access = {
  teamDomain: "matt-winfield.cloudflareaccess.com",
  identityProviderIds: { github: idps.github.id, oneTimePin: idps.oneTimePin.id },
  policyIds: { allowInternalUsers: allowInternal.id },
};
```

Update `cloudflare/README.md`: add the GitHub IdP to "Managed here", and list the new outputs together with the repos that consume them through `StackReference`.

**Done when:** the `infrastructure` PR is merged, CI has applied `cloudflare-dns`, and the agent has applied `ci-credentials`. `gh api repos/matt-winfield/portfolio-v2/environments` lists `production` and `preview` with their secrets and variables. `pulumi stack output access -s matt-winfield-org/cloudflare-dns/prod` shows the IdP and policy IDs. Signing in at `matt-winfield.cloudflareaccess.com` offers GitHub.

## 6. Phase 2: `portfolio-v2/infra` (Pulumi project `portfolio`, applied by CI)

### 6.1 Project files

- `Pulumi.yaml`: `name: portfolio`, `runtime: { name: nodejs, options: { packagemanager: pnpm } }`.
- `Pulumi.prod.yaml` holds only non-sensitive config, since this repo is public. Account-specific IDs come from the shared stack:

```yaml
config:
  portfolio:cmsHostname: cms.matt-winfield.com
  portfolio:siteOrigin: https://www.matt-winfield.com
  portfolio:posthogProjectId: "<numeric project id>" # not secret, but can also come from env if preferred
```

- `package.json`: `@pulumi/pulumi`, `@pulumi/cloudflare`, `@pulumi/random`, and the local PostHog SDK. Scripts: `check`, `preview` (`pulumi preview --stack prod`), `up`, and `apply-outputs` (runs `scripts/apply-outputs-to-wrangler.ts` with `tsx`).
- Providers authenticate from env only. Cloudflare uses `CLOUDFLARE_API_TOKEN`; PostHog uses `POSTHOG_API_KEY` and `POSTHOG_HOST`, which CI maps from the environment secrets. No credentials are stored in stack config.

### 6.2 Modules

| Module             | Creates                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config.ts`        | Reads stack config. Exports `names = { worker: "portfolio-cms", d1: "portfolio-cms", r2: "portfolio-cms-media" }`. Those names must match `cms/wrangler.jsonc`, and the apply script asserts that they do                                                                                                                                                                                                                             |
| `shared.ts`        | `new pulumi.StackReference("matt-winfield-org/cloudflare-dns/prod")`. Exports typed accessors for `accountId`, `access.teamDomain`, `access.identityProviderIds` and `access.policyIds`. Add `accountId` to that stack's outputs too, so this public repo never holds it                                                                                                                                                              |
| `database.ts`      | `cloudflare.D1Database("d1-portfolio-cms", { name: names.d1 })`, `protect: true`. D1 Time Travel gives 30-day point-in-time restore                                                                                                                                                                                                                                                                                                   |
| `storage.ts`       | `cloudflare.R2Bucket("r2-portfolio-cms-media", { name: names.r2, location: "weur" })`, `protect: true`                                                                                                                                                                                                                                                                                                                                |
| `secrets.ts`       | `random.RandomPassword("payload-secret", { length: 48, special: false })`                                                                                                                                                                                                                                                                                                                                                             |
| `access.ts`        | `cloudflare.ZeroTrustAccessApplication("access-app-portfolio-cms")`: `type: self_hosted`, `name: "Portfolio CMS admin"`, `domain: ${cmsHostname}/admin`, `allowedIdps: [github, oneTimePin]` (one-time PIN as the fallback login), `autoRedirectToIdentity: false`, `sessionDuration: "24h"`, `policies: [{ id: allowInternalUsers, precedence: 1 }]`. Other fields follow `createApp()` in `infrastructure/cloudflare/src/access.ts` |
| `feature-flags.ts` | The PostHog flag `cms-content` (§9.4)                                                                                                                                                                                                                                                                                                                                                                                                 |

### 6.3 Outputs (declared in `index.ts`)

```ts
export const cmsUrl = `https://${cmsHostname}`;
export const d1DatabaseId = database.id;
export const d1DatabaseName = database.name;
export const r2BucketName = bucket.name;
export const accessTeamDomain = shared.access.teamDomain;
export const accessAud = accessApp.aud; // not secret; the Worker verifies JWTs against it
export const workerSecrets = pulumi.secret(
  payloadSecret.result.apply((s) => JSON.stringify({ PAYLOAD_SECRET: s })),
);
```

### 6.4 `scripts/apply-outputs-to-wrangler.ts`

Reads `pulumi stack output --json` from stdin and edits `cms/wrangler.jsonc` in place with `jsonc-parser`'s `modify`/`applyEdits`, so comments survive. It sets:

- `d1_databases[0].database_id`
- `vars.CF_ACCESS_TEAM_DOMAIN`
- `vars.CF_ACCESS_AUD`

It also asserts that the worker, D1 and R2 names match. It runs only in CI, and the patched file is never committed.

### 6.5 Local use

`infra/README.md` follows the same structure as `infrastructure/cloudflare/README.md`: what's managed, the layout table, credentials, CI, day to day. The agent runs `pnpm run preview` locally, with a Cloudflare token and PostHog key in its env, to check the code. **CI owns `up`.**

## 7. Phase 3: `cms/` (Payload on Workers, deployed by wrangler)

### 7.1 Scaffold

Run `pnpm dlx create-payload-app@latest -n cms -t with-cloudflare-d1 --no-agent`, then:

- Delete the example collections. Keep `Users` and `Media`.
- Pin versions.

Gotchas found when building the template on 2026-12-01 (Payload 3.94, Next 16, OpenNext 1.20):

- `src/payload.config.ts` imports `./db/migrations`, so a fresh project won't typecheck until the first `payload migrate:create` has run.
- `payload migrate:create` prompts interactively when there's no schema diff. Pass `--skip-empty`, or run it with stdin closed.
- A production build (`NODE_ENV=production`) uses **remote bindings**. The template sets `remoteBindings: isProduction` and `"remote": true` on the D1 binding. `opennextjs-cloudflare build` then needs a Cloudflare token just to collect route config, and fails without one.
  - Fix: drive remote bindings from an explicit flag, `remoteBindings: process.env.PAYLOAD_REMOTE_BINDINGS === "true"`, and remove `"remote": true` from `wrangler.jsonc`.
  - Builds and PR checks then need no credentials. Only `payload migrate` and the seed in CI set `PAYLOAD_REMOTE_BINDINGS=true`.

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
  "d1_databases": [
    {
      "binding": "D1",
      "database_name": "portfolio-cms",
      // Placeholder. CI writes the Pulumi output d1DatabaseId here (infra/scripts/apply-outputs-to-wrangler.ts).
      "database_id": "00000000-0000-0000-0000-000000000000",
    },
  ],
  "r2_buckets": [{ "binding": "R2", "bucket_name": "portfolio-cms-media" }],
  "vars": {
    "PAYLOAD_PUBLIC_SERVER_URL": "https://cms.matt-winfield.com",
    "SITE_ORIGIN": "https://www.matt-winfield.com",
    // Both written by CI from Pulumi outputs. The Access JWT auth strategy uses them (§7.4).
    "CF_ACCESS_TEAM_DOMAIN": "",
    "CF_ACCESS_AUD": "",
  },
  "observability": { "enabled": true },
  // Workers Paid only: uncomment if/when upgraded (§11).
  // "limits": { "cpu_ms": 30000 },
  // Secrets (PAYLOAD_SECRET) are pushed by CI from Pulumi outputs.
}
```

### 7.3 Payload config

- `db: sqliteD1Adapter({ binding: cloudflare.env.D1 })`, using the template's `getCloudflareContext` / `getPlatformProxy` pattern, with the explicit remote flag from §7.1.
- `plugins: [r2Storage({ bucket: cloudflare.env.R2, collections: { media: true } })]`.
- `serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL`, with `cors` and `csrf` set to `[SITE_ORIGIN, serverURL]`.
- `typescript: { outputFile: path.resolve(dirname, "../../app/features/content/payload-types.ts") }`.
- Turn off what isn't used, to save bundle size and CPU:
  - `graphQL: { disable: true }`, and delete the template's `/api/graphql*` routes.
  - Restrict `i18n.supportedLanguages` to `{ en }`.
- Images: `sharp` is unavailable on Workers, so store the originals.

### 7.4 GitHub SSO through Cloudflare Access (no Payload passwords)

The flow:

1. Visiting `https://cms.matt-winfield.com/admin` hits the Access app from §6.2.
2. You sign in with GitHub, or use the one-time PIN fallback.
3. The "Allow internal users" policy checks your email.
4. Access forwards the request with a signed JWT, in the `Cf-Access-Jwt-Assertion` header and the `CF_Authorization` cookie.

`cms/src/auth/cloudflareAccess.ts` is a Payload 3 custom auth strategy on the `users` collection:

```ts
export const users: CollectionConfig = {
  slug: "users",
  auth: {
    // No passwords in deployed environments. Local dev keeps the local strategy plus admin.autoLogin.
    disableLocalStrategy: process.env.NODE_ENV === "production",
    strategies: [cloudflareAccessStrategy],
  },
  fields: [{ name: "email", type: "email", required: true, unique: true }],
};
```

The strategy's `authenticate({ headers, payload })`:

1. Reads the token from the `cf-access-jwt-assertion` header, or else from the `CF_Authorization` cookie. The admin UI's own `/api/*` calls aren't on the Access path, but the browser still sends the cookie.
2. Verifies it with `jose`: `createRemoteJWKSet(new URL(`https://${CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/certs`))`, with `issuer: https://${CF_ACCESS_TEAM_DOMAIN}` and `audience: CF_ACCESS_AUD`. Cache the JWKS at module level.
3. Finds the user by the JWT `email` claim. If there isn't one, it **creates** it. Anyone holding a valid JWT for this AUD has already passed the Access policy, so auto-provisioning is safe.
4. Returns `{ user: { ...user, collection: "users", _strategy: "cloudflare-access" } }`. Any failure returns `{ user: null }`, so the request carries on as anonymous: public read only.

Notes:

- Public reads (`GET /api/<collection>`) stay open to the site. Writes always need an authenticated user.
- Payload's logout won't end the Access session. Point the admin's logout link at `https://${CF_ACCESS_TEAM_DOMAIN}/cdn-cgi/access/logout`.
- With no password hashing, login also costs less CPU on the Free plan (§11).
- The seed no longer creates an admin user. The first GitHub login creates it.

### 7.5 Content model

Read access on every content collection is `() => true`. Writes need an authenticated user. Drafts are off for v1.

| Collection            | Fields (and the current source they come from)                                                                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `technologies`        | `name` (unique), `iconKey` (select over the SVG icon keys in `app/icons`; the site maps the key to a component), `order`, `showOnSkillsPage`                                                  |
| `projects`            | `slug` (unique, indexed), `name`, `codeUrl`, `demoUrl?`, `images` (array of `{ image: upload→media, altText }`), `content` (Lexical), `technologies` (relationship hasMany, ordered), `order` |
| `articles`            | `slug` (unique), `title`, `description?`, `publishedAt`, `lastUpdatedAt?`, `tags` (array of text), `image?` (upload→media), `content` (Lexical)                                               |
| `experience`          | `title`, `company`, `startDate`, `endDate?`. Default sort `-startDate`                                                                                                                        |
| `qualifications`      | `title`, `institution`, `grade`, `order`                                                                                                                                                      |
| `media`               | Template default + required `alt`                                                                                                                                                             |
| `users`               | `email` only (§7.4)                                                                                                                                                                           |
| Global `siteSettings` | `startOfCareer` (date)                                                                                                                                                                        |

Lexical features: the defaults, plus `BlocksFeature({ blocks: [CodeBlock] })`, `UploadFeature`, and `HeadingFeature` h2–h4.

### 7.6 Migrations

- Run `pnpm payload migrate:create initial` against local D1 and commit `src/migrations/`.
- CI runs `payload migrate` with `PAYLOAD_REMOTE_BINDINGS=true` **before** deploying. Schema changes always ship with their migration.

### 7.7 Seed (one-time, create-only, idempotent)

`cms/src/seed/index.ts` runs in CI after migrate (`payload run src/seed/index.ts`):

1. **Media:** upload each referenced file from `public/images/*`, keyed by filename. Skip files that already exist.
2. **Content:** technologies, then projects, articles, experience and qualifications. Upsert by natural key, **create only**. It never updates an existing document, so edits made in the CMS are never overwritten.
3. **Bodies:** MDX goes to Lexical with `convertMarkdownToLexical({ editorConfig, markdown })`, and fenced code becomes the `Code` block with its language. Today's MDX is plain Markdown plus fenced code.
4. Write `siteSettings` only if none exists.
5. Print the created and skipped counts to the job summary.

The seed's `data/` folder holds copies of the current `.ts` and `.mdx` content.

## 8. Phase 4: site changes (`app/`)

The site keeps **two content sources side by side** until the flag is fully rolled out (§9). The hardcoded content is **not** deleted in this PR.

1. **`source.server.ts`:** a `ContentSource` interface (`getArticles`, `getArticle(slug)`, `getProjects`, `getExperience`, `getQualifications`, `getTechnologies`, `getSiteSettings`), with view-model types that both sources return.
   - `getContentSource(request)` evaluates `cms-content` (§9.2) and returns `{ source, flags, headers }`.
   - Fail-safe: if the flag is on but a CMS call throws (and there's no stale cache), serve `staticSource` for that request, log the error, and capture a PostHog `cms_fetch_failed` event. The same applies to an HTTP 5xx or a Cloudflare 1102 (CPU exceeded) response.
2. **`staticSource.server.ts`:** adapts today's `.ts` data. Article and project bodies come from a `slug → lazy MDX component` map.
3. **`cmsSource.server.ts`:**
   - `CMS_URL` comes from `process.env.CMS_URL`, defaulting to `https://cms.matt-winfield.com`.
   - Each call is `fetch(${CMS_URL}/api/<collection>?depth=1&limit=100&sort=...)`, mapped to the view models.
   - Cache in memory with a 60 s TTL, and serve stale on error. Caching also keeps Worker CPU use down (§11).
4. **Routes:** content reads move from module imports into loaders: `about.tsx`, `projects_.tsx`, `skills.tsx`, `blog_.tsx`.
   - Blog: replace the per-post routes with a single `blog+/$slug.tsx`. Its loader returns `{ kind: "mdx", slug }` or `{ kind: "cms", content }`, and a 404 when the slug isn't in the active source. Move the MDX files to `app/features/content/articles/`.
   - Caching while the flag exists: `Cache-Control: private, max-age=60` and `Vary: Cookie`. Switch to `public, max-age=60, stale-while-revalidate=600` in the cleanup PR.
5. **Rich text:** use `RichText` from `@payloadcms/richtext-lexical/react`, with converters that reuse `mdxComponents`.
   - Code blocks are highlighted in the loader with `shiki`, using the theme `rehype-pretty-code` uses today.
   - If that package's peer range requires React 19, write a small Lexical-JSON-to-React renderer in `app/components/richText.tsx` instead.
6. **Technology icons:** an `iconKey → component` map, used by both sources.
7. **Tests:**
   - Loader unit tests run against both sources.
   - A parity test checks that CMS fixtures built from the seed data map to the same view models as `staticSource`.
   - e2e runs twice, as Playwright projects `flag-off` and `flag-on`, through `FLAG_OVERRIDES` against a mock CMS.
8. **CI guard:** in `cms.yml`, run `pnpm --dir cms generate:types`, then `git diff --exit-code app/features/content/payload-types.ts`.

## 9. Phase 5: feature flag rollout (PostHog)

### 9.1 Choice

| Option                             | Free?                            | Verdict                                                                                                                                                                                                                                                                                 |
| ---------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PostHog feature flags** (chosen) | Yes: 1M flag requests/month free | **Already integrated.** `app/entry.client.tsx` initialises posthog-js against the EU project via `ph.matt-winfield.com`. It has a server SDK, person-property targeting, percentage rollouts and a kill switch, tags analytics events with the flag value, and has a Terraform provider |
| GrowthBook / Flagsmith / Unleash   | Free tiers, or self-hosted       | Another vendor or service to run, for no benefit here                                                                                                                                                                                                                                   |
| Env var / hand-rolled cookie       | Yes                              | No percentage rollout or audit trail, and changing it needs a deploy                                                                                                                                                                                                                    |

### 9.2 Server-side evaluation (`app/features/flags/`)

- **Distinct id:** read posthog-js's cookie (`ph_<projectKey>_posthog`, `distinct_id`). On a first visit, generate a UUIDv7 and set it in a first-party `ph_did` cookie (1 year, `SameSite=Lax`). Pass it to `posthog.init(..., { bootstrap: { distinctID, featureFlags } })` through root loader data. Server and client then agree, and nothing flickers.
- **Evaluation:**
  - `posthog-node` with the public project key (`phc_…`, not a secret), using **remote evaluation**. Local evaluation would need a secret on the VPS.
  - Cache results per distinct id for 60 s. Time out after 1.5 s, and **fail closed** on errors (flag off, static content).
- **Opt-in:** if the `ff_beta` cookie contains `cms-content`, pass `personProperties: { beta_cms_content: true }`.
- **`FLAG_OVERRIDES`** (e.g. `cms-content=true`) skips PostHog entirely. It's for e2e and local dev, and is ignored in production unless `ALLOW_FLAG_OVERRIDES=1` is set, which is only ever set in the CI e2e job.

### 9.3 Previewing on production: `/beta`

An unlinked, `noindex` page:

- **Enable** sets `ff_beta=cms-content` (30 days), calls `posthog.setPersonProperties({ beta_cms_content: true })`, and redirects to `/`.
- **Disable** reverses that.
- The page shows each flag's current value and which content source is being served.
- While `cms-content` is on for that visitor during the opt-in stage, every page shows a small "CMS preview" badge.

Opting in only works while the flag's beta release condition exists in PostHog.

### 9.4 The flag as IaC (`infra/src/feature-flags.ts`)

Use the PostHog Terraform provider through Pulumi's bridge: `pulumi package add terraform-provider PostHog/posthog`, with the generated SDK in `infra/sdks/posthog` and committed. Then create `posthog.FeatureFlag("posthog-flag-cms-content")`:

- `key: cms-content`, `name: "Serve site content from Payload CMS"`, `active: true`.
- Initial filters: person property `beta_cms_content = true` → 100%, and everyone else → 0%.
- `ignoreChanges: ["filters", "active", "rolloutPercentage"]`. Rollout is changed in the PostHog UI, and Pulumi never reverts it.
- `retainOnDelete: true`. In the cleanup PR, archive the flag in PostHog instead of deleting it.
- **Fallback** if the provider doesn't fit: a small `pulumi.dynamic.Resource` against the PostHog REST API, with the same create-only filters.

### 9.5 Rollout

| Stage            | Flag state (PostHog UI)          | Who sees CMS content   | Exit criteria                                                                                                  |
| ---------------- | -------------------------------- | ---------------------- | -------------------------------------------------------------------------------------------------------------- |
| 0. Merge PR      | beta condition 100%, everyone 0% | Nobody unless opted in | `cms-deploy` and the site deploy are green                                                                     |
| 1. Owner preview | unchanged                        | Owner, via `/beta`     | Verification checklist below passes, and the CPU check (§11) passes                                            |
| 2. Full rollout  | everyone → 100%                  | Everyone               | One week stable: no `cms_fetch_failed` events, no rise in errors, §11 CPU check still green under real traffic |
| 3. Cleanup PR    | —                                | Everyone (no flag)     | §9.6                                                                                                           |

There's no canary stage. This site's traffic is too low for a 10–25% slice to show anything, and the fallback to static content plus the kill switch make going straight to 100% safe. The week at 100% does the job a canary would.

**Kill switch:** set "everyone" to 0% in PostHog. It takes effect within about 60 s, with no deploy.

**Verification checklist** (the owner, or the agent with Playwright and a `ff_beta` cookie against production):

- [ ] `/admin` redirects to Access. GitHub login works, and the first login creates the Payload user. A GitHub account whose email isn't on the list is refused.
- [ ] `/about`: experience, dates, years of experience and qualifications match the flag-off page.
- [ ] `/projects`: all 5 projects, with R2 images, icons, links and bodies.
- [ ] `/skills`: the technologies match.
- [ ] `/blog`: both articles, in the same order, with tags and dates. Articles render anchors, highlighted code and cover images.
- [ ] An unknown slug gives a 404.
- [ ] Edit a qualification in `/admin`. It shows on `/about` within about 60 s when opted in, and not when opted out.
- [ ] Create a test article. It appears only when opted in. Delete it afterwards.
- [ ] A screenshot diff of flag-off vs flag-on for every page shows nothing unexpected.

### 9.6 Cleanup PR (after stage 2)

- Delete `staticSource.server.ts`, the hardcoded data and MDX, the MDX Vite plugin (if unused), `public/images/*`, the preview badge, and the `cms-content` checks. Keep `/beta` and the flags module.
- Switch caching to `public`.
- Remove the flag resource (`retainOnDelete` keeps it in PostHog) and archive the flag.
- Drop the `flag-off` e2e project and the parity test.

## 10. Phase 6: GitHub Actions (`.github/workflows/cms.yml`)

Action versions and SHAs match `infrastructure/.github/workflows/cloudflare.yml`.

```yaml
name: CMS
on:
  push:
    branches: [master]
    paths: [cms/**, infra/**, .github/workflows/cms.yml]
  pull_request:
    branches: [master]
    paths: [cms/**, infra/**, .github/workflows/cms.yml, app/features/content/payload-types.ts]
concurrency: { group: cms-prod, cancel-in-progress: false } # never cancel a running pulumi up or deploy
permissions: { contents: read, pull-requests: write }
env:
  STACK: matt-winfield-org/portfolio/prod

jobs:
  check: # no secrets needed
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@<sha> # v7
      - uses: pnpm/action-setup@<sha>
      - uses: actions/setup-node@<sha>
        with: { node-version: 24 }
      - run: pnpm --dir infra install --frozen-lockfile && pnpm --dir infra check
      - run: pnpm --dir cms install --frozen-lockfile
      - run: pnpm --dir cms generate:types && git diff --exit-code app/features/content/payload-types.ts
      - run: pnpm --dir cms typecheck && pnpm --dir cms lint
      - run: pnpm --dir cms exec opennextjs-cloudflare build # local bindings only (§7.1)
      - run: pnpm --dir cms exec wrangler deploy --dry-run --outdir /tmp/dry | tee /tmp/dry.log
      - name: Bundle size budget (64 MiB uncompressed limit)
        run: node -e 'const s=require("fs").statSync("/tmp/dry/worker.js").size; console.log(`worker.js ${(s/2**20).toFixed(1)} MiB`); if (s > 48*2**20) process.exit(1)'

  infra-preview:
    if: github.event_name == 'pull_request'
    needs: check
    environment: preview
    runs-on: ubuntu-latest
    env:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }} # read-only token
      PULUMI_ACCESS_TOKEN: ${{ secrets.PULUMI_ACCESS_TOKEN }}
      POSTHOG_API_KEY: ${{ secrets.POSTHOG_PERSONAL_API_KEY }}
      POSTHOG_HOST: ${{ vars.POSTHOG_HOST }}
    steps:
      - uses: actions/checkout@<sha>
      - uses: pnpm/action-setup@<sha>
      - uses: actions/setup-node@<sha>
        with: { node-version: 24 }
      - run: pnpm --dir infra install --frozen-lockfile
      - uses: pulumi/actions@<sha> # v7
        with:
          {
            command: preview,
            work-dir: infra,
            stack-name: "${{ env.STACK }}",
            comment-on-pr: true,
            diff: true,
          }

  infra-up:
    if: github.event_name == 'push'
    needs: check
    environment: production
    runs-on: ubuntu-latest
    outputs:
      cmsUrl: ${{ steps.up.outputs.cmsUrl }}
    env:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
      PULUMI_ACCESS_TOKEN: ${{ secrets.PULUMI_ACCESS_TOKEN }}
      POSTHOG_API_KEY: ${{ secrets.POSTHOG_PERSONAL_API_KEY }}
      POSTHOG_HOST: ${{ vars.POSTHOG_HOST }}
    steps:
      - uses: actions/checkout@<sha>
      - uses: pnpm/action-setup@<sha>
      - uses: actions/setup-node@<sha>
        with: { node-version: 24 }
      - run: pnpm --dir infra install --frozen-lockfile
      - id: up
        uses: pulumi/actions@<sha>
        with: { command: up, work-dir: infra, stack-name: "${{ env.STACK }}", diff: true }

  cms-deploy:
    needs: infra-up
    environment: production
    runs-on: ubuntu-latest
    env:
      CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
      CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
      PULUMI_ACCESS_TOKEN: ${{ secrets.PULUMI_ACCESS_TOKEN }}
    steps:
      - uses: actions/checkout@<sha>
      - uses: pnpm/action-setup@<sha>
      - uses: actions/setup-node@<sha>
        with: { node-version: 24 }
      - uses: pulumi/actions@<sha> # installs the CLI only
      - run: pnpm --dir infra install --frozen-lockfile && pnpm --dir cms install --frozen-lockfile
      - name: Write Pulumi outputs into wrangler.jsonc
        run: pulumi stack output --json -s "$STACK" --cwd infra | pnpm --dir infra apply-outputs ../cms/wrangler.jsonc
      - name: Record D1 Time Travel bookmark
        working-directory: cms
        run: pnpm exec wrangler d1 time-travel info portfolio-cms | tee -a "$GITHUB_STEP_SUMMARY"
      - name: Migrate D1
        working-directory: cms
        run: NODE_ENV=production PAYLOAD_REMOTE_BINDINGS=true PAYLOAD_SECRET=ignore pnpm payload migrate
      - name: Build and deploy
        working-directory: cms
        run: pnpm exec opennextjs-cloudflare build && pnpm exec opennextjs-cloudflare deploy
      - name: Push worker secrets from Pulumi
        working-directory: cms
        run: pulumi stack output workerSecrets --show-secrets -s "$STACK" --cwd ../infra | pnpm exec wrangler secret bulk
      - name: Seed (create-only)
        working-directory: cms
        run: NODE_ENV=production PAYLOAD_REMOTE_BINDINGS=true PAYLOAD_SECRET=ignore pnpm payload run src/seed/index.ts
      - name: Smoke test
        run: |
          curl -fsS "${{ needs.infra-up.outputs.cmsUrl }}/api/articles?limit=1" | jq -e '.totalDocs >= 1'
          # /admin must be behind Access: expect a redirect to the Access login, not a 200
          test "$(curl -s -o /dev/null -w '%{http_code}' "${{ needs.infra-up.outputs.cmsUrl }}/admin")" = "302"
```

Notes:

- **Secret ordering:** on the very first deploy, the Worker briefly runs without `PAYLOAD_SECRET`. If the pinned wrangler supports `wrangler deploy --secrets-file`, deploy with a `mktemp` file instead. Later deploys inherit existing secrets either way.
- **`master.yml`:**
  - Add `posthog-node`.
  - Add an `e2e` job that runs both Playwright projects against the mock CMS (with `ALLOW_FLAG_OVERRIDES=1` in that job only).
  - Make the Docker push wait for `cms-deploy` when both run. The simplest way is for `cms.yml` to expose `workflow_call` and for `master.yml` to call it first.
- The existing `DOCKER_USERNAME` and `DOCKER_TOKEN` secrets can move into `ci-credentials` later, as passed-through config secrets.

## 11. Free plan: CPU check and upgrade path

Workers Free gives **10 ms CPU per request** and 100k requests/day. A request over the CPU limit fails with error 1102. Workers Paid costs **$5/month per account**: 10M requests and 30M CPU-ms a month are included, with a default 30 s CPU per request, configurable up to 5 minutes. Requests for static assets are free on both plans.

**Things this plan already does to keep CPU low:**

- Access blocks anonymous traffic to `/admin`, so bots never render admin pages.
- There's no password hashing (SSO).
- GraphQL is off and only English is loaded.
- The site caches CMS reads for 60 s and falls back to static content while the flag exists.

**Measurement (part of stage 1, and repeated during the first week at 100%):** `scripts/cms-cpu-report.ts` in `cms/` runs locally or as a manual `workflow_dispatch` job.

1. Use Playwright to drive the admin through the preview session: dashboard, each collection list, edit and save a document, upload an image. Hit each public `GET /api/*` endpoint 20 times.
2. Query the Cloudflare GraphQL Analytics API (`workersInvocationsAdaptive`, filtered to `scriptName: "portfolio-cms"`) for the period. Report CPU time p50/p99 and the count of each `status`, in particular `exceededResources` (CPU), together with the path breakdown from Workers Observability.
3. Write the results to the job summary.

**Upgrade to Workers Paid if any of these hold:**

- Public API reads fail with exceeded CPU in more than 0.5% of requests (the site falls back, so this shows up as `cms_fetch_failed` events).
- Normal admin actions fail more than occasionally. Retrying a save twice is tolerable; a broken editor isn't.
- p99 CPU on public reads is consistently above about 8 ms, meaning there's no headroom.

**How to upgrade:**

- Switch the account to Workers Paid in the dashboard. That's a billing action and stays manual.
- Uncomment `limits.cpu_ms` in `wrangler.jsonc`.
- Nothing else changes.

**If you'd rather not pay:** move the admin to run locally, with remote D1 and R2 bindings, and publish content as JSON to R2 for the site to read. This was option 1 in the earlier discussion. It's a follow-up plan, not part of this one.

## 12. Execution order for the local agent

| #   | Step                                                                                                                                                                   | Where          | Exit criteria                                                                                                           |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 0   | Prerequisites (§4). Mint the token minter with `cf`. Ask the owner for the GitHub OAuth App and the PostHog key                                                        | local          | All present                                                                                                             |
| 1   | `infrastructure` PR: the `ci-credentials` project (§5.1) and the `cloudflare-dns` IdP and outputs (§5.2). Set the new config secrets with `pulumi config set --secret` | infrastructure | `pnpm check` green, and the `cloudflare` preview shows only the new IdP and outputs                                     |
| 2   | After the owner merges: CI applies `cloudflare-dns`, the agent runs `pnpm run up` in `ci-credentials`, then does the Pulumi token migration (§5.1.6)                   | local + CI     | §5 "Done when"                                                                                                          |
| 3   | Branch in `portfolio-v2`. Scaffold `cms/` (§7.1 gotchas), add collections, the Access strategy and `migrate:create`                                                    | local          | `pnpm --dir cms dev` works with local D1, and autoLogin reaches the admin                                               |
| 4   | Seed, run locally                                                                                                                                                      | local          | All content in the local admin, code blocks render                                                                      |
| 5   | `infra/` project (§6). `pulumi stack init matt-winfield-org/portfolio/prod`, then `pnpm run preview` locally                                                           | local          | Preview shows D1, R2, the secret, the Access app and the flag, and the StackReference resolves. **Do not `up` locally** |
| 6   | Site changes and flag plumbing (§8, §9.2–9.3) against the local CMS                                                                                                    | local          | Typecheck, unit and parity tests pass. e2e passes in `flag-off` and `flag-on`. Flag-off is pixel-identical to `master`  |
| 7   | Workflows (§10), `.dockerignore`, `infra/README.md`, README section                                                                                                    | local          | `actionlint` clean                                                                                                      |
| 8   | Open **one PR**                                                                                                                                                        | GitHub         | `check` and `infra-preview` green, and the owner reviews                                                                |
| 9   | Merge, then watch `infra-up` → `cms-deploy` → site deploy                                                                                                              | GitHub         | Smoke tests pass, including `/admin` → Access. The live site is unchanged for visitors                                  |
| 10  | Stage 1: GitHub login, the §9.5 checklist, and the §11 CPU report                                                                                                      | local          | Checklist passes, and the CPU report is within budget or an upgrade recommendation goes to the owner                    |
| 11  | Hand over: `/beta`, the PostHog rollout, `/admin` login, and the CPU report                                                                                            | —              | —                                                                                                                       |
| 12  | Owner sets the flag to 100% for everyone (stage 2). The agent reruns the CPU report during the first week                                                              | PostHog        | A week at 100%, stable                                                                                                  |
| 13  | Cleanup PR (§9.6)                                                                                                                                                      | GitHub         | Flag and static content removed                                                                                         |

Manual touchpoints for the owner:

- Create the GitHub OAuth App and the PostHog key, both with no expiry.
- Merge two PRs.
- Ramp the flag in PostHog.
- Upgrade the Workers plan, only if §11 says to.

## 13. Rollback and operations

- **Content:** set the flag to 0% in PostHog, which takes effect within about 60 s with no deploy. This works until the cleanup PR.
- **Worker:** `wrangler rollback`, or the dashboard's Deployments tab.
- **D1:** `wrangler d1 time-travel restore portfolio-cms --bookmark <bookmark from the deploy summary>`.
- **CMS outage or CPU errors:** the site serves its cache, then the static content while the flag exists. After cleanup, cached content only. See §14 for hardening.
- **PostHog down:** flags fail closed.
- **Admin lockout:** the Access policy has a one-time-PIN fallback. The IdPs are `protect`ed in `cloudflare-dns`.
- **Credentials:** they don't expire. If one leaks, run `pulumi up --replace <token URN>` in `infrastructure/ci-credentials` to revoke it and write a new one into GitHub.
- **Destroying:** D1 and R2 are `protect`ed.

## 14. Out of scope / future

- Moving the Remix site to Workers (service binding to the CMS, retiring Docker Hub).
- Publishing content to R2 as JSON, so the site never depends on the CMS at request time. That's also the fallback if Workers Paid is unwanted (§11).
- Payload drafts with a signed preview route on the site.
- An on-publish revalidation hook instead of the 60 s TTL.
- Pulumi OIDC instead of a stored `PULUMI_ACCESS_TOKEN`.

## 15. Decisions

None. Decided:

- the hostname is `cms.matt-winfield.com`;
- the shared deploy tokens cover **all zones** in the account and never expire;
- the §11 upgrade thresholds stand;
- there's no canary stage (preview → 100% → cleanup).
