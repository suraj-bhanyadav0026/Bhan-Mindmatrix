import mongoose from 'mongoose';
import type { ClientRateLimitInfo, IncrementResponse, Options, Store } from 'express-rate-limit';
import { RateLimitBucket } from '../models/RateLimitBucket';

/**
 * MongoDB-backed distributed store for `express-rate-limit` using atomic counters and TTL expiration.
 * Falls back safely to process memory when Mongoose is disconnected (e.g., offline unit tests).
 */
export class MongoRateLimitStore implements Store {
  public prefix: string;
  public localKeys = false;
  private windowMs = 15 * 60 * 1000;
  private memoryFallback = new Map<string, { hits: number; resetTime: number }>();

  constructor(prefix = 'rl:') {
    this.prefix = prefix;
  }

  public init(options: Options): void {
    this.windowMs = options.windowMs;
  }

  private getScopedKey(key: string): string {
    return `${this.prefix}${key}`;
  }

  private isDbConnected(): boolean {
    return mongoose.connection.readyState === 1;
  }

  private memoryIncrement(scopedKey: string): IncrementResponse {
    const now = Date.now();
    const existing = this.memoryFallback.get(scopedKey);
    if (!existing || existing.resetTime <= now) {
      const resetTime = now + this.windowMs;
      this.memoryFallback.set(scopedKey, { hits: 1, resetTime });
      return { totalHits: 1, resetTime: new Date(resetTime) };
    }
    existing.hits += 1;
    return { totalHits: existing.hits, resetTime: new Date(existing.resetTime) };
  }

  public async get(key: string): Promise<ClientRateLimitInfo | undefined> {
    const scopedKey = this.getScopedKey(key);
    const now = new Date();

    if (!this.isDbConnected()) {
      const mem = this.memoryFallback.get(scopedKey);
      if (!mem || mem.resetTime <= Date.now()) return undefined;
      return { totalHits: mem.hits, resetTime: new Date(mem.resetTime) };
    }

    const doc = await RateLimitBucket.findOne({ key: scopedKey, resetTime: { $gt: now } });
    if (!doc) return undefined;
    return { totalHits: doc.hits, resetTime: doc.resetTime };
  }

  public async increment(key: string): Promise<IncrementResponse> {
    const scopedKey = this.getScopedKey(key);
    const now = new Date();
    const nextReset = new Date(now.getTime() + this.windowMs);

    if (!this.isDbConnected()) {
      return this.memoryIncrement(scopedKey);
    }

    try {
      // Increment active window atomically if it has not expired
      const active = await RateLimitBucket.findOneAndUpdate(
        { key: scopedKey, resetTime: { $gt: now } },
        { $inc: { hits: 1 } },
        { new: true }
      );
      if (active) {
        return { totalHits: active.hits, resetTime: active.resetTime };
      }

      // Otherwise reset expired bucket or insert fresh window
      const created = await RateLimitBucket.findOneAndUpdate(
        { key: scopedKey },
        { $set: { hits: 1, resetTime: nextReset } },
        { new: true, upsert: true }
      );
      return {
        totalHits: created?.hits ?? 1,
        resetTime: created?.resetTime ?? nextReset
      };
    } catch {
      return this.memoryIncrement(scopedKey);
    }
  }

  public async decrement(key: string): Promise<void> {
    const scopedKey = this.getScopedKey(key);
    if (!this.isDbConnected()) {
      const mem = this.memoryFallback.get(scopedKey);
      if (mem && mem.hits > 0) mem.hits -= 1;
      return;
    }

    await RateLimitBucket.updateOne(
      { key: scopedKey, hits: { $gt: 0 } },
      { $inc: { hits: -1 } }
    );
  }

  public async resetKey(key: string): Promise<void> {
    const scopedKey = this.getScopedKey(key);
    this.memoryFallback.delete(scopedKey);
    if (this.isDbConnected()) {
      await RateLimitBucket.deleteOne({ key: scopedKey });
    }
  }

  public async resetAll(): Promise<void> {
    this.memoryFallback.clear();
    if (this.isDbConnected()) {
      await RateLimitBucket.deleteMany({ key: { $regex: `^${this.prefix}` } });
    }
  }
}
