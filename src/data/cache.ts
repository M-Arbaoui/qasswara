/**
 * Lightweight in-memory TTL cache. Reuses recent requests, avoids duplicate
 * calls, supports manual bypass (refresh). Per-endpoint TTLs mirror the
 * Gateway's own documented cache table (Game Data Map §11b) — 5 min for
 * user/inventory/battle-by-id, no TTL (always fresh) for battle.getBattles
 * since it's not in that table.
 */
type CacheEntry<T> = { value: T; expiresAt: number };

const cache = new Map<string, CacheEntry<unknown>>();

export function cacheGet<T>(key: string): T | undefined {
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    cache.delete(key);
    return undefined;
  }
  return entry.value as T;
}

export function cacheSet<T>(key: string, value: T, ttlMs: number): void {
  cache.set(key, { value, expiresAt: Date.now() + ttlMs });
}

export function cacheInvalidate(key: string): void {
  cache.delete(key);
}

export function cacheKey(endpoint: string, params: Record<string, unknown>): string {
  return `${endpoint}:${JSON.stringify(params)}`;
}
