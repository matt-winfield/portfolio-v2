/**
 * Stands in for `cloudflare:workers` in unit tests (vitest.config.ts), which run in Node, not
 * workerd: the Worker's env with the production vars and no bindings.
 */
export const env: Partial<Env> = { CMS_URL: "https://cms.matt-winfield.com" };
