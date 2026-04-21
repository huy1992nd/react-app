import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  ServiceUnavailableException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { Response as ExpressResponse } from 'express';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { JwtUser } from '../auth/interfaces/jwt-user.interface';
import { MedAssistSessionStateService } from '../medassist/medassist-session-state.service';
import { MedassistOpenAiService } from '../medassist/medassist-openai.service';
import { SessionLanguageService } from '../medassist/session-language.service';
import { SessionStoreService } from '../medassist/session-store.service';
import { ChatHistoryService } from './chat-history.service';
import { ChatStreamService } from './chat-stream.service';
import { ChatStreamDto } from './dto/chat-stream.dto';

function sseLine(event: string | null, data: object | string): string {
  const payload = typeof data === 'string' ? data : JSON.stringify(data);
  const prefix = event ? `event: ${event}\n` : '';
  return `${prefix}data: ${payload}\n\n`;
}

@ApiTags('chat')
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatStream: ChatStreamService,
    private readonly chatHistory: ChatHistoryService,
    private readonly sessionStore: SessionStoreService,
    private readonly medassistState: MedAssistSessionStateService,
    private readonly sessionLang: SessionLanguageService,
    private readonly openAi: MedassistOpenAiService,
  ) {}

  @Get('conversations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Danh sách cuộc trò chuyện đã lưu' })
  listConversations(@CurrentUser() user: JwtUser) {
    return this.chatHistory.listConversations(user.userId);
  }

  @Post('conversations')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Tạo cuộc trò chuyện mới (UUID)' })
  createConversation(@CurrentUser() user: JwtUser) {
    return this.chatHistory.createConversation(user.userId);
  }

  @Post('conversations/:id/restore')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Mở lại cuộc trò chuyện',
    description:
      'Trả về tin nhắn đã lưu và nạp lại ngữ cảnh trên server để tiếp tục chat.',
  })
  @ApiParam({ name: 'id', format: 'uuid' })
  async restoreConversation(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtUser,
  ) {
    const messages = await this.chatHistory.restoreServerSession(
      user.userId,
      id,
    );
    return { messages };
  }

  @Delete('conversations/:conversationId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Xóa cuộc trò chuyện (DB + RAM)' })
  @ApiParam({ name: 'conversationId', format: 'uuid' })
  deleteConversation(
    @Param('conversationId', ParseUUIDPipe) conversationId: string,
    @CurrentUser() user: JwtUser,
  ): Promise<void> {
    return this.chatHistory.deleteConversation(user.userId, conversationId);
  }

  @Post('stream')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Stream chat MedAssist (SSE)',
    description:
      'Yêu cầu đăng nhập. MedAssist (UC-00…UC-04) chạy trong Nest + Azure OpenAI; SQLite catalog cho gợi ý khoa/bác sĩ.',
  })
  @ApiResponse({ status: 200, description: 'Luồng text/event-stream (SSE).' })
  async stream(
    @Body() body: ChatStreamDto,
    @CurrentUser() user: JwtUser,
    @Res({ passthrough: false }) res: ExpressResponse,
  ): Promise<void> {
    if (!this.openAi.isConfigured()) {
      throw new ServiceUnavailableException(
        'Azure OpenAI chưa cấu hình — xem AZURE_OPENAI_* trong .env.',
      );
    }

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');

    try {
      for await (const token of this.chatStream.streamChat(
        body.session_id,
        body.message,
        user.userId,
      )) {
        res.write(sseLine(null, { token }));
      }
      res.write(sseLine('done', '[DONE]'));
      res.end();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!res.headersSent) {
        res.statusCode = 502;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ statusCode: 502, message: msg }));
        return;
      }
      res.write(sseLine('error', { message: msg }));
      res.end();
    }
  }

  @Delete('sessions/:sessionId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Xóa phiên chat (chỉ RAM)',
    description:
      'Xóa lịch sử hội thoại, trạng thái MedAssist và ngôn ngữ session trong bộ nhớ — không xóa bản ghi DB.',
  })
  @ApiParam({ name: 'sessionId', format: 'uuid' })
  @ApiResponse({ status: 204 })
  clearSession(
    @Param('sessionId', ParseUUIDPipe) sessionId: string,
  ): void {
    this.sessionStore.clear(sessionId);
    this.medassistState.clear(sessionId);
    this.sessionLang.clear(sessionId);
  }
}
