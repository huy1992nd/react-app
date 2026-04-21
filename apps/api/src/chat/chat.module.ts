import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { ChatConversation, ChatMessage } from '../entities';
import { MedassistModule } from '../medassist/medassist.module';
import { ChatHistoryService } from './chat-history.service';
import { ChatController } from './chat.controller';
import { ChatStreamService } from './chat-stream.service';
import { ChatConversationRepository } from './repositories/chat-conversation.repository';
import { ChatMessageRepository } from './repositories/chat-message.repository';

@Module({
  imports: [
    AuthModule,
    MedassistModule,
    TypeOrmModule.forFeature([ChatConversation, ChatMessage]),
  ],
  controllers: [ChatController],
  providers: [
    ChatConversationRepository,
    ChatMessageRepository,
    ChatStreamService,
    ChatHistoryService,
  ],
})
export class ChatModule {}
