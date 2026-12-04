# Languages

The site is in English and Spanish. The text written into the site's code comes from
[Paraglide JS](https://inlang.com/m/gerre34r/library-inlang-paraglideJs). Content from the CMS
comes in the visitor's language from Payload's localization (see `cms/README.md`).

## How a visitor's language is chosen

In order (`project.inlang/paraglide.config.ts`):

1. in preview mode, the language the document is being edited in, from the CMS's Preview link
   (`previewLocaleStrategy` in `features/preview/preview.server.ts`);
2. the `locale` cookie, which the language menu (`languageMenu.tsx`) sets;
3. the browser's languages (`Accept-Language`);
4. English.

`paraglideMiddleware` (`src/server.ts`) decides once per request, so `getLocale()` works in
rendering, loaders and server functions. The page is rendered in that language with
`<html lang>` set, and the browser reads the language back from there
(`adoptServerRenderedLocale`, called in `router.tsx`), so hydration always matches. Choosing
another language in the menu sets the cookie (and leaves a preview's language) and reloads the
page.

Responses carry `Vary: Cookie, Accept-Language` (added by the middleware), and CMS requests include
the `locale`, so caches keep each language apart.

## Messages

Messages live in `site/messages/<locale>.json`, with flat keys prefixed by where they're used
(`nav_blog`, `about_intro`, `blog_published`). They use the
[inlang message format](https://inlang.com/m/reootnfj/plugin-inlang-messageFormat): `{name}` for a
variable, and a `match` on a plural for counts (see `duration_years`).

Paraglide compiles them into `src/paraglide` (generated and gitignored), one function per message:

```tsx
import { m } from "@/paraglide/messages.js";

<h1>{m.about_title()}</h1>
<p>{m.about_intro({ years })}</p>
```

- **Type-checked:** a message that doesn't exist, or a missing or misnamed variable, is a type
  error. `pnpm typecheck` and `pnpm test` compile the messages first; `vite dev` and `vite build`
  do it through the Vite plugin.
- **Only what's used ships:** each message is its own module, so a page's chunks carry only the
  messages its components import, with nothing to declare per route. Each message holds every
  language, so a page carries its own messages in Spanish as well as English. That costs a few
  hundred bytes per page, and it's why splitting the build per language
  (`experimentalPerLocaleBuild`) isn't used: it can't run alongside TanStack Start's and
  Cloudflare's build orchestration.
- **Complete translations:** `messages.test.ts` fails if a language is missing a message, has one
  English doesn't, or uses different variables or plural selectors. Paraglide falls back to English
  rather than failing, so this test is what catches a forgotten translation.

### Adding a message

1. Add it to `messages/en.json` and every other `messages/<locale>.json`.
2. Import `m` and call it. Rerun `pnpm paraglide` if your editor doesn't see the new message
   (`pnpm dev` recompiles on save).

### Dates and long text

- **Dates:** use `formatDate` (`formatDate.ts`), not `Intl.DateTimeFormat`: Intl's output depends
  on the runtime's ICU data, which differs between the Worker and browsers, so it wouldn't
  hydrate.
- **Articles:** each part of an article (title, description, tags, body) is checked separately for
  a translation, and a part that's still in English gets `lang="en"` (`langUnlessPage`). The
  article page notes when the body isn't translated yet.
- **Long text** such as the privacy policy goes in a component per language, loaded only for the
  visitor's language (see `routes/privacy-policy.tsx`).

## Adding a language

1. Add its code to `locales` in `project.inlang/settings.json`.
2. Add `messages/<code>.json`, with every message translated (`messages.test.ts` checks).
3. Fix the type errors this causes: its name in `languageNames` (`locale.ts`), its date-fns locale
   in `formatDate.ts` and its privacy policy component in `routes/privacy-policy.tsx`.
4. Add it to the CMS's `localization` (`cms/src/payload.config.ts`) and translate the content
   there.

The language menu lists every language in `locales` with no changes.
