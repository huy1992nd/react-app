import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatMessage } from '../../entities/chat-message.entity';

@Injectable()
export class ChatMessageRepository {
  constructor(
    @InjectRepository(ChatMessage)
    private readonly repo: Repository<ChatMessage>,
  ) {}

  create(entity: Partial<ChatMessage>): ChatMessage {
    return this.repo.create(entity);
  }

  findByConversationOrdered(conversationId: string): Promise<ChatMessage[]> {
    return this.repo.find({
      where: { conversationId },
      order: { createdAt: 'ASC' },
      select: ['role', 'content'],
    });
  }

  save(entities: ChatMessage[]): Promise<ChatMessage[]> {
    return this.repo.save(entities);
  }
}
