import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import LRUCache from 'lru-cache';

export type ChatRole = 'user' | 'assistant' | 'system';

export interface ChatMessage {
  role: ChatRole;
  content: string;
}

@Injectable()
export class SessionStoreService {
  /** lru-cache v5 — default export, TTL = `maxAge` (ms), xóa = `.del()` */
  private readonly cache: LRUCache;
  private readonly maxMessages: number;

  constructor(config: ConfigService) {
    const ttlSec = Number(config.get('SESSION_TTL_SECONDS') ?? 1800);
    this.maxMessages = Number(config.get('SESSION_MAX_MESSAGES') ?? 20);
    this.cache = new LRUCache({
      max: 10_000,
      maxAge: ttlSec * 1000,
      updateAgeOnGet: true,
    });
  }

  getHistory(sessionId: string): ChatMessage[] {
    const v = this.cache.get(sessionId) as ChatMessage[] | undefined;
    return [...(v ?? [])];
  }

  /** Ghi đè toàn bộ lịch sử (dùng khi khôi phục từ DB). */
  replaceHistory(sessionId: string, messages: ChatMessage[]): void {
    this.cache.set(sessionId, [...messages]);
  }

  extend(sessionId: string, messages: ChatMessage[]): void {
    const history = [
      ...((this.cache.get(sessionId) as ChatMessage[] | undefined) ?? []),
    ];
    history.push(...messages);
    const trimmed =
      history.length > this.maxMessages
        ? history.slice(-this.maxMessages)
        : history;
    this.cache.set(sessionId, trimmed);
  }

  clear(sessionId: string): boolean {
    if (!this.cache.has(sessionId)) {
      return false;
    }
    this.cache.del(sessionId);
    return true;
  }
}
