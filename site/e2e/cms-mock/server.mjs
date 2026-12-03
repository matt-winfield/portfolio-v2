// A stand-in for the CMS's REST API, for e2e tests: serves the recorded fixtures in
// e2e/fixtures/cms (real responses from a locally seeded CMS) and the images they reference, so
// the flag-on tests don't depend on the deployed CMS.
//
// Draft reads (`draft=true` with the e2e PREVIEW_SECRET, wrangler.jsonc) see one unpublished change,
// for the preview tests: the newest article's title ends in " (draft)". Like the real CMS, any
// other request gets published content only.
//
//   node e2e/cms-mock/server.mjs   (PORT, default 3101)
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(here, "../fixtures/cms");
const imagesDir = path.join(here, "../../public/images");
const port = Number(process.env.PORT ?? 3101);
const previewSecret = "e2e-preview-secret";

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
    if (url.pathname === "/api/globals/site-settings") {
      return sendJson(response, readFixture("site-settings"));
    }
    const collection = /^\/api\/([a-z-]+)$/.exec(url.pathname)?.[1];
    if (collection) {
      const drafts =
        url.searchParams.get("draft") === "true" &&
        request.headers["x-preview-secret"] === previewSecret;
      const fixture = readFixture(collection);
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

function readFixture(name) {
  return JSON.parse(readFileSync(path.join(fixturesDir, `${name}.json`), "utf8"));
}

/** The fixture with the drafts' changes: the newest article's title */
function withDrafts(collection, fixture) {
  if (collection !== "articles") {
    return fixture;
  }
  const [newest, ...rest] = fixture.docs;
  return { ...fixture, docs: [{ ...newest, title: `${newest.title} (draft)` }, ...rest] };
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
