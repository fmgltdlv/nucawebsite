export type Env = {
  DB: D1Database
  R2: R2Bucket
  ASSETS: Fetcher
  EMAIL?: SendEmail
  CF_VERSION_METADATA?: WorkerVersionMetadata
  JWT_SECRET: string
  /** Only used to seed the first admin when `users` is empty. Optional after bootstrap. */
  ADMIN_PASSWORD?: string
  ADMIN_EMAIL?: string
  /** Recipient for scheduled uptime-down alerts. Falls back to ADMIN_EMAIL. */
  UPTIME_ALERT_EMAIL?: string
  /** Cloudflare Turnstile secret key (optional bot protection on login). */
  TURNSTILE_SECRET_KEY?: string
  /** Cloudflare Turnstile site key (public; shown on login form). */
  TURNSTILE_SITE_KEY?: string
  /** Comma-separated frontend hostnames allowed by Siteverify (no localhost in production). */
  TURNSTILE_HOSTNAMES?: string
}