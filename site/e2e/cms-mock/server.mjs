// A stand-in for the CMS's REST API, for e2e tests: serves the recorded fixtures in
// e2e/fixtures/cms (real responses from a locally seeded CMS) and the images they reference, so
// the tests don't depend on the deployed CMS.
//
// Languages: `locale=es` gets <collection>.es.json where there is one (the English fixture with the
// Spanish fields from a locally seeded CMS laid over it), and `fallback-locale=none` gets
// <collection>.es.no-fallback.json, which only has what's really translated.
//
// Draft reads (`draft=true` with the e2e PREVIEW_SECRET, wrangler.jsonc) see one unpublished change,
// for the preview tests: the newest article's title ends in " (draft)". Like the real CMS, any
// other request gets published content only.
//
// For Live Preview: /live-preview-host stands in for the admin's Live Preview panel (it frames
// `src` and sends the save message), and POST /e2e/save stands in for an autosave: the first
// qualification's draft title ends in " (draft <number of saves>)".
//
//   node e2e/cms-mock/server.mjs   (PORT, default 3101)
import { existsSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(here, "../fixtures/cms");
/** The CMS seed's images, which the fixtures were recorded from */
const imagesDir = path.join(here, "../../../cms/src/seed/data/images");
const port = Number(process.env.PORT ?? 3101);
const previewSecret = "e2e-preview-secret";
let saves = 0;

const contentTypes = { ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp" };

createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://localhost:${port}`);
  try {
    if (url.pathname.startsWith("/api/media/file/")) {
      const file = path.basename(url.pathname);
      response.writeHead(200, {
        "Content-Type": contentTypes[path.extname(file)] ?? "application/octet-stream",
      });
      response.end(readFileSync(path.join(imagesDir, file)));
      return;
    }
    if (url.pathname === "/live-preview-host") {
      response.writeHead(200, { "Content-Type": "text/html" });
      response.end(
        livePreviewHost(url.searchParams.get("src") ?? "", url.searchParams.has("popup")),
      );
      return;
    }
    if (url.pathname === "/e2e/save" && request.method === "POST") {
      saves += 1;
      return sendJson(response, { saves });
    }
    if (url.pathname === "/api/globals/site-settings") {
      return sendJson(response, readFixture("site-settings"));
    }
    const collection = /^\/api\/([a-z-]+)$/.exec(url.pathname)?.[1];
    if (collection) {
      const drafts =
        url.searchParams.get("draft") === "true" &&
        request.headers["x-preview-secret"] === previewSecret;
      const fixture = readFixture(collection, url.searchParams);
      return sendJson(
        response,
        findDocs(drafts ? withDrafts(collection, fixture) : fixture, url.searchParams),
      );
    }
    // The site only checks this answers
    if (url.pathname === "/") {
      return sendJson(response, { ok: true });
    }
    response.writeHead(404).end();
  } catch {
    response.writeHead(404).end();
  }
}).listen(port, () => console.log(`Mock CMS on http://localhost:${port}`));

function readFixture(name, params) {
  const locale = params?.get("locale");
  const noFallback = params?.get("fallback-locale") === "none";
  const candidates = [
    ...(locale && locale !== "en"
      ? [`${name}.${locale}${noFallback ? ".no-fallback" : ""}.json`]
      : []),
    `${name}.json`,
  ];
  const file = candidates.find((candidate) => existsSync(path.join(fixturesDir, candidate)));
  return JSON.parse(readFileSync(path.join(fixturesDir, file ?? `${name}.json`), "utf8"));
}

/** The fixture with the drafts' changes: the newest article's and first qualification's titles */
function withDrafts(collection, fixture) {
  const suffix = { articles: " (draft)", qualifications: ` (draft ${saves})` }[collection];
  if (!suffix) {
    return fixture;
  }
  const [first, ...rest] = fixture.docs;
  return { ...fixture, docs: [{ ...first, title: `${first.title}${suffix}` }, ...rest] };
}

/**
 * Like the admin's Live Preview panel: frames `src` (or with `popup`, opens it in a window, like
 * "Open in new window"), notes the page's ready message, and `window.save()` sends the message
 * Payload sends after each save.
 */
function livePreviewHost(src, popup) {
  const previewSrc = JSON.stringify(src).replaceAll("<", "\\u003c");
  return `<!doctype html><title>Live Preview</title>
<iframe width="1200" height="800"></iframe>
<script>
  const frame = document.querySelector("iframe");
  const preview = ${popup} ? window.open(${previewSrc}) : frame.contentWindow;
  if (!${popup}) frame.src = ${previewSrc};
  window.ready = false;
  addEventListener("message", (event) => {
    if (event.data?.type === "payload-live-preview" && event.data.ready) window.ready = true;
  });
  window.save = () => preview.postMessage({ type: "payload-document-event" }, "*");
</script>`;
}

/** Applies the only filters the site uses: where[slug][equals] and limit. */
function findDocs(fixture, params) {
  const slug = params.get("where[slug][equals]");
  const limit = Number(params.get("limit") ?? fixture.docs.length);
  const docs = fixture.docs.filter((doc) => !slug || doc.slug === slug).slice(0, limit);
  return { ...fixture, docs, totalDocs: docs.length };
}

function sendJson(response, body) {
  response.writeHead(200, { "Content-Type": "application/json" });
  response.end(JSON.stringify(body));
}
