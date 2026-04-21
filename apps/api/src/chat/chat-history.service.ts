import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { ChatMessage as ChatMessageRow } from '../entities/chat-message.entity';
import { MedAssistSessionStateService } from '../medassist/medassist-session-state.service';
import { SessionLanguageService } from '../medassist/session-language.service';
import type { ChatMessage as RamChatMessage } from '../medassist/session-store.service';
import { SessionStoreService } from '../medassist/session-store.service';
import { ChatConversationRepository } from './repositories/chat-conversation.repository';
import { ChatMessageRepository } from './repositories/chat-message.repository';

export interface ConversationSummaryDto {
  id: string;
  title: string | null;
  updatedAt: string;
}

export interface ChatMessageDto {
  role: 'user' | 'assistant';
  content: string;
}

@Injectable()
export class ChatHistoryService {
  constructor(
    private readonly convRepo: ChatConversationRepository,
    private readonly msgRepo: ChatMessageRepository,
    private readonly sessionStore: SessionStoreService,
    private readonly medassistState: MedAssistSessionStateService,
    private readonly sessionLang: SessionLanguageService,
  ) {}

  async createConversation(userId: string): Promise<{ id: string }> {
    const id = randomUUID();
    const c = this.convRepo.create({
      id,
      userId,
      title: null,
    });
    await this.convRepo.save(c);
    return { id };
  }

  async listConversations(userId: string): Promise<ConversationSummaryDto[]> {
    const rows = await this.convRepo.findByUserOrdered(userId);
    return rows.map((r) => ({
      id: r.id,
      title: r.title,
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  async getMessages(
    userId: string,
    conversationId: string,
  ): Promise<ChatMessageDto[]> {
    await this.assertOwner(userId, conversationId);
    const msgs = await this.msgRepo.findByConversationOrdered(conversationId);
    return msgs.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));
  }

  /** Nạp RAM từ DB để stream tiếp có đúng ngữ cảnh hội thoại. */
  async restoreServerSession(
    userId: string,
    conversationId: string,
  ): Promise<ChatMessageDto[]> {
    const msgs = await this.getMessages(userId, conversationId);
    const ram: RamChatMessage[] = msgs.map((m) => ({
      role: m.role,
      content: m.content,
    }));
    this.sessionStore.replaceHistory(conversationId, ram);
    this.medassistState.clear(conversationId);
    this.sessionLang.clear(conversationId);
    return msgs;
  }

  async deleteConversation(userId: string, conversationId: string): Promise<void> {
    const conv = await this.convRepo.findOneByUserAndId(userId, conversationId);
    if (!conv) {
      throw new NotFoundException('Không tìm thấy cuộc trò chuyện');
    }
    await this.convRepo.remove(conv);
    this.sessionStore.clear(conversationId);
    this.medassistState.clear(conversationId);
    this.sessionLang.clear(conversationId);
  }

  async recordTurn(
    userId: string,
    sessionId: string,
    userText: string,
    assistantText: string,
  ): Promise<void> {
    let conv = await this.convRepo.findOneByUserAndId(userId, sessionId);
    if (!conv) {
      conv = this.convRepo.create({
        id: sessionId,
        userId,
        title: null,
      });
    }
    const excerpt = userText.trim().slice(0, 120);
    if (!conv.title && excerpt) {
      conv.title = excerpt;
    }
    await this.convRepo.save(conv);

    const u = this.msgRepo.create({
      conversationId: sessionId,
      role: 'user',
      content: userText,
    });
    const a = this.msgRepo.create({
      conversationId: sessionId,
      role: 'assistant',
      content: assistantText,
    });
    await this.msgRepo.save([u, a]);
  }

  private async assertOwner(
    userId: string,
    conversationId: string,
  ): Promise<void> {
    const n = await this.convRepo.countByUserAndId(userId, conversationId);
    if (n === 0) {
      throw new NotFoundException('Không tìm thấy cuộc trò chuyện');
    }
  }
}
