# Site

The portfolio site at https://www.matt-winfield.com: [TanStack Start](https://tanstack.com/start) (React 19, TanStack Router and React Query) running on Cloudflare Workers.

## Layout

| Path                       | What                                                                                                                                                      |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/server.ts`            | The Worker's entry: redirects the bare domain to `www`, then hands over to TanStack Start                                                                 |
| `src/start.ts`             | Global request middleware: the visitor's distinct ID and feature flags (`features/flags`)                                                                 |
| `src/router.tsx`           | The router, with a React Query client per request                                                                                                         |
| `src/routes/`              | File-based, typed routes. `pl.$.ts` proxies Plausible on the site's domain (PostHog goes through the shared proxy Worker in matt-winfield/infrastructure) |
| `src/features/content/`    | Content from the CMS: server functions, React Query options, and the CMS source                                                                           |
| `src/components/richText/` | Renders CMS rich text (article and project bodies)                                                                                                        |
| `wrangler.jsonc`           | The Worker: custom domains, the CMS service binding, vars, and the `dev`/`e2e` environments                                                               |

Pages load data in route loaders with `queryClient.ensureQueryData(...)`, and components read it with `useSuspenseQuery(...)`. The data comes from server functions (`*.functions.ts`), which read the CMS: its published content, or its drafts while previewing.

## Development

```bash
pnpm install
pnpm --filter site dev          # http://localhost:5173, in workerd (wrangler.jsonc's `dev` environment)
```

### Against a local CMS

Run the CMS (see [`cms/README.md`](../cms/README.md)) on http://localhost:3000, which the `dev` environment's `CMS_URL` points at.

To try draft previews, set the CMS's `PREVIEW_SECRET` (its `.env`) in `site/.dev.vars` (ignored by Git), then use a document's **Preview** button in the local admin:

```bash
PREVIEW_SECRET=local-preview-secret
```

### Draft previews

`src/features/preview/`: the CMS's Preview button links to `/preview` with a path and expiry signed with `PREVIEW_SECRET` (shared with the CMS). A valid link sets a signed `draft-preview` cookie for 4 hours. While it's set, every page reads the CMS's drafts, uncached and sent as `private, no-store`, under a banner whose **Exit preview** clears the cookie. Drafts are only given to requests carrying the secret, so the cookie can't be forged into draft access.

In the CMS's Live Preview panel, the page tells the CMS it's ready and refetches its content (React Query) each time the CMS says it saved (`liveRefresh.ts`). Preview pages may only be framed by the site and the CMS (`frame-ancestors`).

## Technology icons

Technologies (skills and projects) show icons by key: any [Simple Icons](https://simpleicons.org/) slug, or a file in `src/icons/technologies/` for brands Simple Icons has dropped (a file there also replaces a Simple Icons icon with the same name). Override file names may only use `a-z`, `0-9`, `_` and `-`; the build stops on any other.

- `vite/technologyIcons.ts` copies every icon into `public/technology-icons/` (ignored by Git) when dev or a build starts, so each is its own static file.
- `src/features/technologyIcon.tsx` draws one with a CSS mask in the accent colour. Icons aren't in the JS bundle, and the browser only downloads the ones on the page.
- The CMS offers every icon by brand name. Its options are generated: after updating `simple-icons` or adding a file to `src/icons/technologies/`, run `pnpm --filter site generate:icon-options` (Node 22.18 or later, which runs TypeScript directly) and commit `cms/src/collections/technologyIconOptions.ts`. A unit test checks that every option and content key has an icon.
- Simple Icons removes brands in its major versions. The generator never drops an icon the CMS already offers, since live content may use it: if an update removed one, it stops and prints how to save the old SVG into `src/icons/technologies/`. To drop an unused one on purpose, pass `--drop <key>`.

## Profile photo

`src/features/profilePhoto/` shows the photo in a circle with a depth effect: a WebGL shader shifts each pixel by its depth as the mouse moves, the phone tilts (Android; iOS would need a permission prompt), or a finger drags over it. With reduced motion, no WebGL, or before it loads, the plain image shows.

The images in `public/images/` were made once, outside the repo's dependencies:

- `profile-{416,768}.{avif,webp}`: a square crop of the original, resized and encoded with [sharp](https://sharp.pixelplumbing.com/) (AVIF quality 50, WebP 75). sharp drops the EXIF data, including any location.
- `profile-depth.webp`: a depth map (white is near) of the 768px crop, from [Depth Anything V2 small](https://huggingface.co/onnx-community/depth-anything-v2-small) run with `@huggingface/transformers`' `depth-estimation` pipeline. It's resized to 384px, normalised and blurred slightly (radius 1.2), so edges don't tear.

To change the photo, regenerate all five files from the same crop, so the depth map lines up.

## Checks

```bash
pnpm --filter site typecheck
pnpm --filter site test         # Vitest
pnpm --filter site test:e2e     # Playwright: builds the Worker for the e2e environment, with a mock CMS
```

## Deployment

`main.yml` runs `pnpm --filter site run deploy` (`vite build && wrangler deploy`) after the CMS deploys. The Worker's env types (`worker-configuration.d.ts`) aren't committed: `typecheck` generates them with `wrangler types` (also `pnpm --filter site cf-typegen`).
