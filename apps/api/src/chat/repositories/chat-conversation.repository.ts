import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatConversation } from '../../entities/chat-conversation.entity';

@Injectable()
export class ChatConversationRepository {
  constructor(
    @InjectRepository(ChatConversation)
    private readonly repo: Repository<ChatConversation>,
  ) {}

  create(entity: Partial<ChatConversation>): ChatConversation {
    return this.repo.create(entity);
  }

  save(entity: ChatConversation): Promise<ChatConversation> {
    return this.repo.save(entity);
  }

  findByUserOrdered(userId: string): Promise<ChatConversation[]> {
    return this.repo.find({
      where: { userId },
      order: { updatedAt: 'DESC' },
      select: ['id', 'title', 'updatedAt'],
    });
  }

  findOneByUserAndId(
    userId: string,
    conversationId: string,
  ): Promise<ChatConversation | null> {
    return this.repo.findOne({
      where: { id: conversationId, userId },
    });
  }

  countByUserAndId(userId: string, conversationId: string): Promise<number> {
    return this.repo.count({
      where: { id: conversationId, userId },
    });
  }

  remove(entity: ChatConversation): Promise<ChatConversation> {
    return this.repo.remove(entity);
  }
}
