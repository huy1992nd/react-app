import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class MedassistOpenAiService {
  private client: OpenAI | null = null;

  constructor(private readonly config: ConfigService) {}

  isConfigured(): boolean {
    const apiKey = this.config.get<string>('AZURE_OPENAI_API_KEY')?.trim();
    const endpoint = this.config.get<string>('AZURE_OPENAI_ENDPOINT')?.trim();
    const deployment = this.config.get<string>('AZURE_OPENAI_DEPLOYMENT')?.trim();
    return Boolean(apiKey && endpoint && deployment);
  }

  getDeployment(): string {
    return this.config.get<string>('AZURE_OPENAI_DEPLOYMENT')?.trim() ?? '';
  }

  getClient(): OpenAI {
    if (!this.client) {
      const apiKey = this.config.get<string>('AZURE_OPENAI_API_KEY')?.trim();
      const endpoint =
        this.config.get<string>('AZURE_OPENAI_ENDPOINT')?.trim()?.replace(/\/$/, '') ??
        '';
      const deployment =
        this.config.get<string>('AZURE_OPENAI_DEPLOYMENT')?.trim() ?? '';
      const apiVersion =
        this.config.get<string>('AZURE_OPENAI_API_VERSION')?.trim() ?? '2024-10-21';
      if (!apiKey || !endpoint || !deployment) {
        throw new Error(
          'Thiếu AZURE_OPENAI_ENDPOINT, AZURE_OPENAI_API_KEY hoặc AZURE_OPENAI_DEPLOYMENT',
        );
      }
      const baseURL = endpoint.includes('/deployments/')
        ? endpoint
        : `${endpoint}/openai/deployments/${deployment}`;
      this.client = new OpenAI({
        apiKey,
        baseURL,
        defaultQuery: { 'api-version': apiVersion },
        defaultHeaders: { 'api-key': apiKey },
      });
    }
    return this.client;
  }
}
