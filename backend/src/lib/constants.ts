import { loadEnv } from '@medusajs/framework/utils'

import { assertValue } from 'utils/assert-value'

loadEnv(process.env.NODE_ENV || 'development', process.cwd())

/**
 * Is development environment
 */
export const IS_DEV = process.env.NODE_ENV === 'development'

/**
 * Public URL for the backend
 */
export const BACKEND_URL = process.env.BACKEND_PUBLIC_URL ?? process.env.RAILWAY_PUBLIC_DOMAIN_VALUE ?? 'http://localhost:9000'

/**
 * Database URL for Postgres instance used by the backend
 */
export const DATABASE_URL = assertValue(
  process.env.DATABASE_URL,
  'Environment variable for DATABASE_URL is not set',
)

/**
 * (optional) Redis URL for Redis instance used by the backend
 */
export const REDIS_URL = process.env.REDIS_URL;

/**
 * Admin CORS origins
 */
export const ADMIN_CORS = process.env.ADMIN_CORS;

/**
 * Auth CORS origins
 */
export const AUTH_CORS = process.env.AUTH_CORS;

/**
 * Store/frontend CORS origins
 */
export const STORE_CORS = process.env.STORE_CORS;

/**
 * JWT Secret used for signing JWT tokens
 */
export const JWT_SECRET = assertValue(
  process.env.JWT_SECRET,
  'Environment variable for JWT_SECRET is not set',
)

/**
 * Cookie secret used for signing cookies
 */
export const COOKIE_SECRET = assertValue(
  process.env.COOKIE_SECRET,
  'Environment variable for COOKIE_SECRET is not set',
)

/**
 * (optional) Minio configuration for file storage
 */
// export const MINIO_ENDPOINT = process.env.MINIO_ENDPOINT;
// export const MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY;
// export const MINIO_SECRET_KEY = process.env.MINIO_SECRET_KEY;
// export const MINIO_BUCKET = process.env.MINIO_BUCKET; // Optional, if not set bucket will be called: medusa-media

// cloundinary configuration for file storage:
export const CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY;
export const CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET;

/**
 * (optional) Resend API Key and from Email - do not set if using SendGrid
 */
export const RESEND_API_KEY = process.env.RESEND_API_KEY;
export const RESEND_FROM_EMAIL = process.env.RESEND_FROM_EMAIL || process.env.RESEND_FROM;

/**
 * (laptop only) LOCAL_SMTP=localhost:1025 sends every email to MailHog instead of Resend,
 * so the whole shop can be tried without a Resend key. Never set it on Railway.
 */
export const LOCAL_SMTP = process.env.LOCAL_SMTP || '';

/** True when the shop can send email: through Resend, or to MailHog on a laptop. */
export const EMAIL_ENABLED = !!(RESEND_API_KEY && RESEND_FROM_EMAIL) || !!LOCAL_SMTP;

/**
 * (optional) Store details used in customer emails (order receipts etc.)
 * STORE_SUPPORT_EMAIL is used as the reply-to, so customers can just hit reply.
 */
export const STORE_NAME = process.env.STORE_NAME || 'The Obana Company'
export const STOREFRONT_URL = (process.env.STOREFRONT_URL || 'https://www.theobanacompany.co.uk').replace(/\/$/, '')
export const STORE_SUPPORT_EMAIL = process.env.STORE_SUPPORT_EMAIL || 'Obanacompany@gmail.com'

/**
 * Who gets the "New order" email for every order. Several addresses can be
 * given, separated by commas. Defaults to STORE_SUPPORT_EMAIL.
 */
export const STORE_ORDER_ALERT_EMAILS = (process.env.STORE_ORDER_ALERT_EMAIL || STORE_SUPPORT_EMAIL)
  .split(',')
  .map((e) => e.trim())
  .filter(Boolean)
export const STORE_INSTAGRAM = process.env.STORE_INSTAGRAM || 'theobanacompany'

/**
 * (optionl) SendGrid API Key and from Email - do not set if using Resend
 */
export const SENDGRID_API_KEY = process.env.SENDGRID_API_KEY;
export const SENDGRID_FROM_EMAIL = process.env.SENDGRID_FROM_EMAIL || process.env.SENDGRID_FROM;

/**
 * (optional) Stripe API key and webhook secret
 */
export const STRIPE_API_KEY = process.env.STRIPE_API_KEY;
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

/**
 * (optional) Meilisearch configuration
 */
export const MEILISEARCH_HOST = process.env.MEILISEARCH_HOST;
export const MEILISEARCH_ADMIN_KEY = process.env.MEILISEARCH_ADMIN_KEY;

/**
 * Worker mode
 */
export const WORKER_MODE =
  (process.env.MEDUSA_WORKER_MODE as 'worker' | 'server' | 'shared' | undefined) ?? 'shared'

/**
 * Disable Admin
 */
export const SHOULD_DISABLE_ADMIN = process.env.MEDUSA_DISABLE_ADMIN === 'true'
