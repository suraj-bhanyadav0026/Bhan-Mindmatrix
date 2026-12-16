import dotenv from 'dotenv';
import type { StringValue } from 'ms';
dotenv.config();

const DEFAULT_ACCESS_TOKEN_EXPIRES_IN: StringValue = '1h';
const DEFAULT_REFRESH_TOKEN_EXPIRES_IN: StringValue = '7d';

/**
 * Strict regex for valid JWT duration formats (positive integer followed optionally by standard time unit).
 * Compatible with `ms` and `jsonwebtoken` SignOptions.
 */
const JWT_DURATION_REGEX = /^([1-9]\d*)\s*(years?|yrs?|y|weeks?|w|days?|d|hours?|hrs?|h|minutes?|mins?|m|seconds?|secs?|s|milliseconds?|msecs?|ms)?$/i;

/**
 * Type guard verifying if a string conforms to the `StringValue` template literal type.
 */
function isStringValue(val: string): val is StringValue {
  return JWT_DURATION_REGEX.test(val.trim());
}

/**
 * Validates and parses JWT expiration configuration with runtime safety.
 * Rejects empty, zero, negative, or malformed duration strings.
 * Throws a descriptive configuration error if an invalid value is supplied.
 */
export function validateJwtDuration(
  envVarName: string,
  envVal: string | undefined,
  fallback: StringValue
): StringValue | number {
  if (envVal === undefined || envVal.trim() === '') {
    return fallback;
  }

  const trimmed = envVal.trim();
  if (!isStringValue(trimmed)) {
    throw new Error(
      `[Configuration Error] Invalid JWT duration for ${envVarName}: "${envVal}". ` +
      `Expected a positive duration string (e.g., '15m', '1h', '7d') or positive number of seconds.`
    );
  }

  // If it's a pure numeric string (e.g., "3600"), return as number
  if (/^\d+$/.test(trimmed)) {
    const num = parseInt(trimmed, 10);
    if (num <= 0) {
      throw new Error(`[Configuration Error] JWT duration for ${envVarName} must be positive (> 0), received ${num}.`);
    }
    return num;
  }

  return trimmed;
}

const DEV_DEFAULT_JWT_SECRET = 'bhan_mindmatrix_default_dev_secret_minimum_64_characters_safe_for_local';
const DEV_DEFAULT_REFRESH_SECRET = 'bhan_mindmatrix_default_dev_refresh_secret_local_safe';
const DEV_DEFAULT_ADMIN_KEY = 'bhan_admin_bootstrap_key_dev_safe';
const DEV_DEFAULT_TEACHER_CODE = 'bhan_teacher_invite_2026';
const DEV_DEFAULT_RESEARCHER_TOKEN = 'bhan_researcher_token_2026';

const rawClientOrigins = process.env.CORS_ORIGIN || process.env.CLIENT_ORIGIN || 'http://localhost:3000';
const allowedOrigins = rawClientOrigins
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean);

const envCookieSameSite = (process.env.COOKIE_SAME_SITE || '').toLowerCase();
const cookieSameSite: 'strict' | 'lax' | 'none' =
  envCookieSameSite === 'strict' || envCookieSameSite === 'lax' || envCookieSameSite === 'none'
    ? envCookieSameSite
    : 'lax';
const cookieSecure = cookieSameSite === 'none'
  ? true
  : process.env.NODE_ENV === 'production' && process.env.COOKIE_SECURE !== 'false';

const rawTrustProxy = (process.env.TRUST_PROXY || '').trim();
const trustProxy: boolean | number | string =
  rawTrustProxy === 'true'
    ? 1
    : /^\d+$/.test(rawTrustProxy)
      ? parseInt(rawTrustProxy, 10)
      : rawTrustProxy || false;

const rateLimitStore =
  process.env.RATE_LIMIT_STORE === 'mongodb' ||
  (process.env.NODE_ENV === 'production' && process.env.RATE_LIMIT_STORE !== 'memory')
    ? 'mongodb'
    : 'memory';

export const config = {
  port: parseInt(process.env.PORT || '5000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  trustProxy,
  clientOrigin: allowedOrigins[0] || 'http://localhost:3000',
  allowedOrigins,
  cookie: {
    sameSite: cookieSameSite,
    secure: cookieSecure
  },
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/bhan_mindmatrix',
  adminBootstrapKey: process.env.ADMIN_BOOTSTRAP_KEY || DEV_DEFAULT_ADMIN_KEY,
  teacherInviteCode: process.env.TEACHER_INVITE_CODE || DEV_DEFAULT_TEACHER_CODE,
  researcherApprovalToken: process.env.RESEARCHER_APPROVAL_TOKEN || DEV_DEFAULT_RESEARCHER_TOKEN,
  jwt: {
    secret: process.env.JWT_SECRET || DEV_DEFAULT_JWT_SECRET,
    expiresIn: validateJwtDuration('JWT_EXPIRES_IN', process.env.JWT_EXPIRES_IN, DEFAULT_ACCESS_TOKEN_EXPIRES_IN),
    refreshSecret: process.env.JWT_REFRESH_SECRET || DEV_DEFAULT_REFRESH_SECRET,
    refreshExpiresIn: validateJwtDuration('JWT_REFRESH_EXPIRES_IN', process.env.JWT_REFRESH_EXPIRES_IN, DEFAULT_REFRESH_TOKEN_EXPIRES_IN)
  },
  email: {
    webhookUrl: (process.env.EMAIL_WEBHOOK_URL || '').trim(),
    webhookBearerToken: (process.env.EMAIL_WEBHOOK_BEARER_TOKEN || '').trim(),
    fromAddress: (process.env.EMAIL_FROM || 'no-reply@bhanmatrix.edu').trim()
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10), // 15 mins
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
    authMaxRequests: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '10', 10), // 10 attempts per window
    store: rateLimitStore
  }
};

// Production Environment Validation Check
if (config.isProduction) {
  const missingEnvs: string[] = [];
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET === DEV_DEFAULT_JWT_SECRET) {
    missingEnvs.push('JWT_SECRET (non-default, min 32 chars)');
  }
  if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET.length < 32 || process.env.JWT_REFRESH_SECRET === DEV_DEFAULT_REFRESH_SECRET) {
    missingEnvs.push('JWT_REFRESH_SECRET (non-default, min 32 chars)');
  }
  if (process.env.JWT_SECRET && process.env.JWT_REFRESH_SECRET && process.env.JWT_SECRET === process.env.JWT_REFRESH_SECRET) {
    missingEnvs.push('JWT_REFRESH_SECRET must differ from JWT_SECRET');
  }
  if (!process.env.MONGODB_URI) missingEnvs.push('MONGODB_URI');
  if (!process.env.ADMIN_BOOTSTRAP_KEY || process.env.ADMIN_BOOTSTRAP_KEY === DEV_DEFAULT_ADMIN_KEY) {
    missingEnvs.push('ADMIN_BOOTSTRAP_KEY (non-default)');
  }
  if (!process.env.TEACHER_INVITE_CODE || process.env.TEACHER_INVITE_CODE === DEV_DEFAULT_TEACHER_CODE) {
    missingEnvs.push('TEACHER_INVITE_CODE (non-default)');
  }
  if (!process.env.RESEARCHER_APPROVAL_TOKEN || process.env.RESEARCHER_APPROVAL_TOKEN === DEV_DEFAULT_RESEARCHER_TOKEN) {
    missingEnvs.push('RESEARCHER_APPROVAL_TOKEN (non-default)');
  }
  if ((!process.env.CORS_ORIGIN && !process.env.CLIENT_ORIGIN) || allowedOrigins.includes('*')) {
    missingEnvs.push('CORS_ORIGIN or CLIENT_ORIGIN (explicit origin, no wildcard with credentials)');
  }
  if (envCookieSameSite === 'none' && process.env.COOKIE_SECURE === 'false') {
    missingEnvs.push('COOKIE_SECURE cannot be false when COOKIE_SAME_SITE=none');
  }

  if (missingEnvs.length > 0) {
    throw new Error(`[Configuration Error] Critical production environment validation failed: ${missingEnvs.join(', ')}`);
  }

  if (!config.email.webhookUrl) {
    console.warn('[Configuration Warning] EMAIL_WEBHOOK_URL is not configured; outbound password reset and guardian consent emails will not be delivered.');
  }
}
