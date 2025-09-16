import Redis from 'ioredis';
import { env } from '../config/env';

type Cache = {
  get(key: string): Promise<string|null>;
  setex(key: string, ttlSec: number, val: string): Promise<void>;
  del(key: string): Promise<void>;
};

class MemoryCache implements Cache {
  private store = new Map<string, { v: string; exp: number }>();
  async get(k: string) {
    const e = this.store.get(k);
    if (!e) return null;
    if (Date.now() > e.exp) { this.store.delete(k); return null; }
    return e.v;
  }
  async setex(k: string, ttl: number, v: string) { this.store.set(k, { v, exp: Date.now()+ttl*1000 }); }
  async del(k: string) { this.store.delete(k); }
}

let client: Cache;

try {
  const r = new Redis(env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1 });
  await r.connect();
  client = {
    async get(k){ return r.get(k); },
    async setex(k,ttl,v){ await r.setex(k, ttl, v); },
    async del(k){ await r.del(k); },
  };
  // @ts-ignore
  r.on('error', () => {});
} catch {
  client = new MemoryCache();
  console.log('Redis not available, using in-memory cache');
}

export const cache = client;
