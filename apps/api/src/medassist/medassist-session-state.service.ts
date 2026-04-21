import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import LRUCache from 'lru-cache';
import type { SymptomEntity } from './medassist-types';

export interface MedAssistSessionState {
  symptoms: SymptomEntity[];
  diseases: { name: string; confidence: number }[];
  severity: string | null;
  disclaimer: string | null;
  recommendationSummary: string | null;
}

@Injectable()
export class MedAssistSessionStateService {
  private readonly cache: LRUCache;

  constructor(config: ConfigService) {
    const ttlSec = Number(config.get('SESSION_TTL_SECONDS') ?? 1800);
    this.cache = new LRUCache({
      max: 10_000,
      maxAge: ttlSec * 1000,
      updateAgeOnGet: true,
    });
  }

  getState(sessionId: string): MedAssistSessionState {
    let s = this.cache.get(sessionId) as MedAssistSessionState | undefined;
    if (!s) {
      s = {
        symptoms: [],
        diseases: [],
        severity: null,
        disclaimer: null,
        recommendationSummary: null,
      };
      this.cache.set(sessionId, s);
    }
    return s;
  }

  clear(sessionId: string): boolean {
    if (!this.cache.has(sessionId)) {
      return false;
    }
    this.cache.del(sessionId);
    return true;
  }
}
