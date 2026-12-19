import type { MediMapResult } from "./types";

/**
 * 간단한 인메모리 검색 결과 캐시.
 * - 서버리스(Vercel)에서는 인스턴스가 유지되는 동안만 동작하는 best-effort 캐시다.
 * - 개발 중 HMR 이나 라우트 재평가에도 유지되도록 globalThis 에 보관한다.
 */

const TTL_MS = 6 * 60 * 60 * 1000; // 6시간
const MAX_ENTRIES = 200;

interface CacheEntry {
  value: MediMapResult;
  expiresAt: number;
}

const globalForCache = globalThis as unknown as {
  __medimapSearchCache?: Map<string, CacheEntry>;
};

const store: Map<string, CacheEntry> =
  globalForCache.__medimapSearchCache ?? new Map<string, CacheEntry>();
globalForCache.__medimapSearchCache = store;

export function normalizeCacheKey(query: string): string {
  return query.normalize("NFC").trim().replace(/\s+/g, " ").toLowerCase();
}

export function cacheGet(query: string): MediMapResult | null {
  const key = normalizeCacheKey(query);
  const entry = store.get(key);
  if (!entry) return null;

  if (entry.expiresAt <= Date.now()) {
    store.delete(key);
    return null;
  }

  // 최근 사용 항목을 뒤로 보내 LRU 처럼 유지
  store.delete(key);
  store.set(key, entry);

  // 캐시에서 꺼낸 결과는 cached=true 로 표시한 복사본을 돌려준다.
  return {
    ...entry.value,
    meta: { ...entry.value.meta, cached: true },
  };
}

export function cacheSet(query: string, value: MediMapResult): void {
  const key = normalizeCacheKey(query);

  if (store.has(key)) store.delete(key);
  store.set(key, { value, expiresAt: Date.now() + TTL_MS });

  while (store.size > MAX_ENTRIES) {
    const oldestKey = store.keys().next().value;
    if (oldestKey === undefined) break;
    store.delete(oldestKey);
  }
}

export function cacheStats(): { size: number; maxEntries: number; ttlMs: number } {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (entry.expiresAt <= now) store.delete(key);
  }
  return { size: store.size, maxEntries: MAX_ENTRIES, ttlMs: TTL_MS };
}
