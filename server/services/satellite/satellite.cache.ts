interface CacheItem<T> {
  value: T;
  expiresAt: number;
}

class SatelliteCache {
  private store: Map<string, CacheItem<any>> = new Map();
  private hits = 0;
  private misses = 0;

  constructor() {
    // Periodic sweep every 5 minutes to reclaim memory
    setInterval(() => this.cleanup(), 5 * 60 * 1000).unref();
  }

  public get<T>(key: string): T | null {
    const item = this.store.get(key);
    if (!item) {
      this.misses++;
      return null;
    }

    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    return item.value as T;
  }

  public set<T>(key: string, value: T, ttlSeconds: number = 900): void {
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.store.set(key, { value, expiresAt });
  }

  public has(key: string): boolean {
    const item = this.store.get(key);
    if (!item) return false;
    if (Date.now() > item.expiresAt) {
      this.store.delete(key);
      return false;
    }
    return true;
  }

  public delete(key: string): void {
    this.store.delete(key);
  }

  public clear(): void {
    this.store.clear();
    this.hits = 0;
    this.misses = 0;
  }

  public getStats() {
    const total = this.hits + this.misses;
    const ratio = total > 0 ? Math.round((this.hits / total) * 100) / 100 : 1.0;
    return {
      size: this.store.size,
      hits: this.hits,
      misses: this.misses,
      hitRatio: ratio
    };
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, item] of this.store.entries()) {
      if (now > item.expiresAt) {
        this.store.delete(key);
      }
    }
  }
}

export const satelliteCache = new SatelliteCache();
