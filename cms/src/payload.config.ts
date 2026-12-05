import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { type CloudflareContext, getCloudflareContext } from "@opennextjs/cloudflare";
import { sqliteD1Adapter } from "@payloadcms/db-d1-sqlite";
import { r2Storage } from "@payloadcms/storage-r2";
import { en } from "@payloadcms/translations/languages/en";
import { buildConfig } from "payload";
import type { GetPlatformProxyOptions } from "wrangler";

import { Articles } from "./collections/Articles";
import { Experience } from "./collections/Experience";
import { Media } from "./collections/Media";
import { Projects } from "./collections/Projects";
import { Qualifications } from "./collections/Qualifications";
import { Technologies } from "./collections/Technologies";
import { Users } from "./collections/Users";
import { editor } from "./fields/richText";
import { SiteSettings } from "./globals/SiteSettings";

const dirname = path.dirname(fileURLToPath(import.meta.url));
const isProduction = process.env.NODE_ENV === "production";
const serverURL = process.env.PAYLOAD_PUBLIC_SERVER_URL || "http://localhost:3000";
const siteOrigin = process.env.SITE_ORIGIN || "http://localhost:5173";

const cloudflare =
  isCLI() || !isProduction
    ? await getCloudflareContextFromWrangler()
    : await getCloudflareContext({ async: true });

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    // Sign-in is GitHub through Cloudflare Access (src/auth/cloudflareAccess.ts)
    meta: { titleSuffix: " | Portfolio CMS" },
  },
  collections: [Articles, Projects, Technologies, Experience, Qualifications, Media, Users],
  globals: [SiteSettings],
  editor,
  secret: process.env.PAYLOAD_SECRET || "",
  // Only the site reads the API, over REST. Turning these off saves bundle size and CPU on Workers.
  graphQL: { disable: true },
  i18n: { supportedLanguages: { en } },
  // Content languages. A field marked `localized` has a value per language; Spanish falls back to
  // English where it hasn't been translated (the site shows which articles are untranslated)
  localization: {
    locales: [
      { code: "en", label: "English" },
      { code: "es", label: "Español" },
    ],
    defaultLocale: "en",
    fallback: true,
  },
  cors: [siteOrigin, serverURL],
  csrf: [siteOrigin, serverURL],
  typescript: {
    // The site imports these types (type-only), so they're written into its tree
    outputFile: path.resolve(dirname, "../../site/src/features/content/payload-types.ts"),
    // The site has no `payload` package, so the module augmentation lives in src/payload-generated.d.ts
    declare: false,
  },
  // Migrations run from CI (`payload migrate`) before each deploy, not on Worker start-up
  // push: false keeps local dev on the same committed migrations as production
  db: sqliteD1Adapter({ binding: cloudflare.env.D1, push: false }),
  logger: isProduction ? cloudflareLogger() : undefined,
  plugins: [r2Storage({ bucket: cloudflare.env.R2, collections: { media: true } })],
});

/** True when running the payload CLI or `next` (local dev, build, migrate, seed). */
function isCLI(): boolean {
  return process.argv.some((value) => {
    const resolved = realpath(value);
    return (
      !!resolved &&
      (resolved.endsWith(path.join("payload", "bin.js")) ||
        resolved.endsWith(path.join("next", "dist", "bin", "next")))
    );
  });
}

function realpath(value: string): string | undefined {
  try {
    return fs.existsSync(value) ? fs.realpathSync(value) : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Bindings through wrangler, for the CLI and local dev. Local D1/R2 emulation by default; real
 * remote bindings only when PAYLOAD_REMOTE_BINDINGS=true *and* the bindings are marked remote in
 * wrangler.jsonc, which only CI's deploy job does (infra/scripts/apply-outputs-to-wrangler.ts).
 * So builds and checks never need Cloudflare credentials.
 * Adapted from https://github.com/opennextjs/opennextjs-cloudflare/blob/d00b3a13e42e65aad76fba41774815726422cc39/packages/cloudflare/src/api/cloudflare-context.ts#L328
 */
function getCloudflareContextFromWrangler(): Promise<CloudflareContext> {
  return import(/* webpackIgnore: true */ `${"__wrangler".replaceAll("_", "")}`).then(
    ({ getPlatformProxy }) =>
      getPlatformProxy({
        environment: process.env.CLOUDFLARE_ENV,
        remoteBindings: process.env.PAYLOAD_REMOTE_BINDINGS === "true",
      } satisfies GetPlatformProxyOptions),
  );
}

/** JSON logs, which Workers Observability can parse. */
function cloudflareLogger() {
  return {
    level: process.env.PAYLOAD_LOG_LEVEL || "info",
    trace: jsonLog("trace", console.debug),
    debug: jsonLog("debug", console.debug),
    info: jsonLog("info", console.log),
    warn: jsonLog("warn", console.warn),
    error: jsonLog("error", console.error),
    fatal: jsonLog("fatal", console.error),
    silent: () => {},
    // oxlint-disable-next-line typescript/no-explicit-any -- Payload doesn't export its logger type
  } as any;
}

function jsonLog(level: string, fn: typeof console.log) {
  return (objOrMsg: object | string, msg?: string) =>
    fn(
      JSON.stringify(
        typeof objOrMsg === "string"
          ? { level, msg: objOrMsg }
          : {
              level,
              ...objOrMsg,
              msg: msg ?? (objOrMsg as { msg?: string }).msg,
            },
      ),
    );
}
