import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import LRUCache from 'lru-cache';

@Injectable()
export class SessionLanguageService {
  private readonly cache: LRUCache;

  constructor(config: ConfigService) {
    const ttlSec = Number(config.get('SESSION_TTL_SECONDS') ?? 1800);
    this.cache = new LRUCache({
      max: 10_000,
      maxAge: ttlSec * 1000,
      updateAgeOnGet: true,
    });
  }

  get(sessionId: string): string | undefined {
    return this.cache.get(sessionId) as string | undefined;
  }

  set(sessionId: string, languageCode: string): void {
    this.cache.set(sessionId, languageCode);
  }

  clear(sessionId: string): boolean {
    if (!this.cache.has(sessionId)) {
      return false;
    }
    this.cache.del(sessionId);
    return true;
  }
}
