# Site

The portfolio site at https://www.matt-winfield.com: [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router and React Query) running on Cloudflare Workers.

## Layout

| Path                          | What                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------ |
| `src/server.ts`               | The Worker's entry: redirects the bare domain to `www`, then hands over to TanStack Start              |
| `src/start.ts`                | Global request middleware: the visitor's distinct ID and feature flags (`features/flags`)              |
| `src/router.tsx`              | The router, with a React Query client per request                                                      |
| `src/routes/`                 | File-based, typed routes. `ingest.$.ts` and `pl.$.ts` proxy PostHog and Plausible on the site's domain |
| `src/features/content/`       | Content: server functions, React Query options, and the two sources (built-in and CMS)                 |
| `src/components/richText.tsx` | Renders CMS rich text with the same components as the MDX bodies                                       |
| `wrangler.jsonc`              | The Worker: custom domains, the CMS service binding, vars, and the `dev`/`e2e-*` environments          |

Pages load data in route loaders with `queryClient.ensureQueryData(...)`, and components read it with `useSuspenseQuery(...)`. The data comes from server functions (`*.functions.ts`), which pick the visitor's content source from the `cms-content` flag.

## Development

```bash
pnpm install
pnpm --filter site dev          # http://localhost:5173, in workerd (wrangler.jsonc's `dev` environment)
```

### Against a local CMS

Run the CMS (see [`cms/README.md`](../cms/README.md)) on http://localhost:3000, which the `dev` environment's `CMS_URL` points at. To force the flag on, create `site/.dev.vars` (ignored by Git):

```bash
FLAG_OVERRIDES=cms-content=true
```

## Checks

```bash
pnpm --filter site typecheck
pnpm --filter site test         # Vitest
pnpm --filter site test:e2e     # Playwright: builds the Worker for e2e-flag-off and e2e-flag-on, with a mock CMS
```

## Deployment

`master.yml` runs `pnpm --filter site run deploy` (`vite build && wrangler deploy`) after the CMS deploys. The Worker's env types (`worker-configuration.d.ts`) aren't committed: `typecheck` generates them with `wrangler types` (also `pnpm --filter site cf-typegen`).
