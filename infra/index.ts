import { createAdminAccess } from "./src/access";
import { activeDatabase, cmsHostname, names, posthogProjectId } from "./src/config";
import { createDatabase, createPreviousDatabase } from "./src/database";
import { createCmsContentFlag } from "./src/feature-flags";
import { createWorkerSecrets } from "./src/secrets";
import { sharedInfrastructure } from "./src/shared";
import { createMediaBucket } from "./src/storage";

const shared = sharedInfrastructure();
const database = createDatabase(shared.accountId);
const previousDatabase = createPreviousDatabase(shared.accountId);
const activeD1 = activeDatabase === "weur" ? database : previousDatabase;
const bucket = createMediaBucket(shared.accountId);
const adminAccess = createAdminAccess(shared, cmsHostname);
const workerSecrets = createWorkerSecrets();
const cmsContentFlag = createCmsContentFlag(posthogProjectId);

// Read by CI (.github/workflows/master.yml) and written into cms/wrangler.jsonc by
// scripts/apply-outputs-to-wrangler.ts. Nothing is copied by hand.

/** Public URL of the CMS. */
export const cmsUrl = `https://${cmsHostname}`;
/** Worker name, as in cms/wrangler.jsonc. */
export const workerName = names.worker;
/** The database the CMS Worker binds (config.ts's activeDatabase). */
export const d1DatabaseId = activeD1.id;
export const d1DatabaseName = activeD1.name;
/** Where master.yml copies the content from until the Worker uses the new database. */
export const previousD1DatabaseName = previousDatabase.name;
export const r2BucketName = bucket.name;
/** Access team domain; the Worker fetches its JWT signing keys from it. */
export const accessTeamDomain = shared.access.apply((access) => access.teamDomain);
/** The admin Access app's AUD tag; the Worker only accepts JWTs for it. Not secret. */
export const accessAud = adminAccess.aud;
/** The Worker's secrets as JSON for `wrangler secret bulk`. Secret. */
export { workerSecrets };
export const featureFlagKey = cmsContentFlag.key;
