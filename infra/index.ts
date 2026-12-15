import { createAdminAccess } from "./src/access";
import { cmsHostname, names } from "./src/config";
import { createDatabase } from "./src/database";
import { createPosthogSettings } from "./src/posthog";
import { createWorkerSecrets } from "./src/secrets";
import { createSentryProject } from "./src/sentry";
import { sharedInfrastructure } from "./src/shared";
import { createMediaBucket } from "./src/storage";

const shared = sharedInfrastructure();
const database = createDatabase(shared.accountId);
const bucket = createMediaBucket(shared.accountId);
const adminAccess = createAdminAccess(shared, cmsHostname);
const secrets = createWorkerSecrets();
createPosthogSettings();
const sentryProject = createSentryProject();

// Read by CI (.github/workflows/main.yml) and written into cms/wrangler.jsonc by
// scripts/apply-outputs-to-wrangler.ts. Nothing is copied by hand.

/** Public URL of the CMS. */
export const cmsUrl = `https://${cmsHostname}`;
/** Worker name, as in cms/wrangler.jsonc. */
export const workerName = names.worker;
export const d1DatabaseId = database.id;
export const d1DatabaseName = database.name;
export const r2BucketName = bucket.name;
/** Access team domain; the Worker fetches its JWT signing keys from it. */
export const accessTeamDomain = shared.access.apply((access) => access.teamDomain);
/** The admin Access app's AUD tag; the Worker only accepts JWTs for it. Not secret. */
export const accessAud = adminAccess.aud;
/** The CMS Worker's secrets as JSON for `wrangler secret bulk`. Secret. */
export const workerSecrets = secrets.cms;
/** The site Worker's secrets, likewise. Secret. */
export const siteWorkerSecrets = secrets.site;
/** The site's Sentry DSN, which its build reads (VITE_SENTRY_DSN). Public: the SDK sends it. */
export const sentryDsn = sentryProject.dsn;
