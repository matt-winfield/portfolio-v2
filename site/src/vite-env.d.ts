interface ImportMetaEnv {
  /** Set by the deploy from infra/'s stack output `sentryDsn` (features/monitoring/config.ts). */
  readonly VITE_SENTRY_DSN?: string;
}
