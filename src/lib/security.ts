import crypto from "node:crypto";

/**
 * Sanitizes a user-supplied URL so dangerous schemes (javascript:, data:, vbscript:)
 * can never be emitted as clickable href attributes in HTML or DOCX exports.
 */
export function safeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("javascript:") ||
    lower.startsWith("data:") ||
    lower.startsWith("vbscript:")
  ) {
    return "";
  }

  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return "";
    }
    return parsed.toString();
  } catch {
    return "";
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

const RATE_WINDOW_MS = 60_000; // 1 minute
const RATE_MAX_REQUESTS = 15;
const MAX_TRACKED_IPS = 2000;

const rateBuckets = new Map<string, number[]>();

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

/**
 * Lightweight sliding-window rate limiter per client IP.
 * For multi-region/high-scale production deployments, replace the Map store
 * with Upstash Redis (@upstash/ratelimit) while keeping this interface identical.
 */
export function checkRateLimit(
  clientKey: string,
  now = Date.now(),
  maxRequests = RATE_MAX_REQUESTS,
  windowMs = RATE_WINDOW_MS,
): RateLimitResult {
  const cutoff = now - windowMs;
  const existing = (rateBuckets.get(clientKey) ?? []).filter((ts) => ts > cutoff);

  if (existing.length >= maxRequests) {
    const oldest = existing[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(clientKey, existing);
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  existing.push(now);
  rateBuckets.set(clientKey, existing);

  // Bounded memory guard
  if (rateBuckets.size > MAX_TRACKED_IPS) {
    const oldestKey = rateBuckets.keys().next().value;
    if (oldestKey) rateBuckets.delete(oldestKey);
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitsForTest(): void {
  rateBuckets.clear();
}

interface CachedEntry {
  status: number;
  body: Record<string, unknown>;
  expiresAt: number;
}

const IDEMPOTENCY_TTL_MS = 5 * 60_000; // 5 minutes
const MAX_IDEMPOTENCY_ENTRIES = 500;
const idempotencyCache = new Map<string, CachedEntry>();

/**
 * Hashes the Idempotency-Key header with SHA-256 so raw keys or tokens are never stored.
 */
export function hashIdempotencyKey(rawKey: string): string {
  return crypto.createHash("sha256").update(rawKey.trim()).digest("hex");
}

export function getIdempotentResponse(rawKey: string | null, now = Date.now()): CachedEntry | null {
  if (!rawKey || rawKey.trim().length < 8 || rawKey.trim().length > 128) return null;
  const hash = hashIdempotencyKey(rawKey);
  const entry = idempotencyCache.get(hash);
  if (!entry) return null;
  if (entry.expiresAt <= now) {
    idempotencyCache.delete(hash);
    return null;
  }
  return entry;
}

export function setIdempotentResponse(
  rawKey: string | null,
  status: number,
  body: Record<string, unknown>,
  now = Date.now(),
): void {
  if (!rawKey || rawKey.trim().length < 8 || rawKey.trim().length > 128) return;
  const hash = hashIdempotencyKey(rawKey);
  idempotencyCache.set(hash, {
    status,
    body,
    expiresAt: now + IDEMPOTENCY_TTL_MS,
  });

  if (idempotencyCache.size > MAX_IDEMPOTENCY_ENTRIES) {
    const oldestKey = idempotencyCache.keys().next().value;
    if (oldestKey) idempotencyCache.delete(oldestKey);
  }
}

export function resetIdempotencyCacheForTest(): void {
  idempotencyCache.clear();
}

export function generateIdempotencyKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}
