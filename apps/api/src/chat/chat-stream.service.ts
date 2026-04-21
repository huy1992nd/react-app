import {
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MedassistOpenAiService } from '../medassist/medassist-openai.service';
import { MedassistTurnService } from '../medassist/medassist-turn.service';
import { SessionStoreService } from '../medassist/session-store.service';
import { ChatHistoryService } from './chat-history.service';

async function* streamPlainTextWords(text: string): AsyncGenerator<string> {
  const words = text.trim().split(/\s+/).filter(Boolean);
  for (let i = 0; i < words.length; i++) {
    yield words[i] + (i < words.length - 1 ? ' ' : '');
  }
}

@Injectable()
export class ChatStreamService {
  private readonly logger = new Logger(ChatStreamService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly openAi: MedassistOpenAiService,
    private readonly turn: MedassistTurnService,
    private readonly sessionStore: SessionStoreService,
    private readonly history: ChatHistoryService,
  ) {}

  async *streamChat(
    sessionId: string,
    userMessage: string,
    userId: string,
  ): AsyncGenerator<string> {
    if (!this.openAi.isConfigured()) {
      throw new ServiceUnavailableException(
        'Azure OpenAI chưa cấu hình (AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY, AZURE_OPENAI_DEPLOYMENT).',
      );
    }

    const { rejection, augmentation } =
      await this.turn.runMedassistPreprocess(sessionId, userMessage);

    if (rejection) {
      for await (const w of streamPlainTextWords(rejection)) {
        yield w;
      }
      const rejText = rejection.trim();
      this.sessionStore.extend(sessionId, [
        { role: 'user', content: userMessage },
        { role: 'assistant', content: rejText },
      ]);
      try {
        await this.history.recordTurn(userId, sessionId, userMessage, rejText);
      } catch (err) {
        this.logger.warn(
          `Không lưu lịch sử: ${err instanceof Error ? err.message : err}`,
        );
      }
      return;
    }

    const history = this.sessionStore.getHistory(sessionId);
    let systemContent =
      this.config.get<string>('SYSTEM_PROMPT')?.trim() ||
      'You are a helpful assistant.';
    if (augmentation.trim()) {
      systemContent = `${systemContent}\n\n${augmentation}`;
    }

    const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] =
      [{ role: 'system', content: systemContent }];
    for (const m of history) {
      if (m.role === 'user' || m.role === 'assistant') {
        messages.push({ role: m.role, content: m.content });
      }
    }
    messages.push({ role: 'user', content: userMessage });

    const client = this.openAi.getClient();
    const deployment = this.openAi.getDeployment();

    let stream: AsyncIterable<unknown>;
    try {
      stream = (await client.chat.completions.create({
        model: deployment,
        messages,
        stream: true,
      })) as AsyncIterable<unknown>;
    } catch (err) {
      this.logger.error(
        `Azure OpenAI streaming failed: ${err instanceof Error ? err.message : err}`,
      );
      throw err;
    }

    const assistantBuffer: string[] = [];
    for await (const chunk of stream) {
      const c = chunk as {
        choices?: { delta?: { content?: string | null } }[];
      };
      if (!c.choices?.length) {
        continue;
      }
      const token = c.choices[0]?.delta?.content;
      if (token) {
        assistantBuffer.push(token);
        yield token;
      }
    }

    if (!assistantBuffer.length) {
      this.logger.warn(
        `Azure OpenAI returned zero content chunks (deployment=${deployment}).`,
      );
    }

    const fullReply = assistantBuffer.join('').trim();
    if (fullReply) {
      this.sessionStore.extend(sessionId, [
        { role: 'user', content: userMessage },
        { role: 'assistant', content: fullReply },
      ]);
      try {
        await this.history.recordTurn(userId, sessionId, userMessage, fullReply);
      } catch (err) {
        this.logger.warn(
          `Không lưu lịch sử: ${err instanceof Error ? err.message : err}`,
        );
      }
    }
  }
}
