import { Injectable } from '@nestjs/common';
import { LLMClient, Config, Message } from '@/common/ai/coze-sdk-replacement';

@Injectable()
export class VisionService {
  private client: LLMClient;

  constructor() {
    this.client = new LLMClient({ apiKey: process.env.DOUBAO_API_KEY });
  }

  async analyzeImage(imageUrl: string, prompt: string) {
    const messages: Message[] = [
      {
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          {
            type: 'image_url',
            image_url: {
              url: imageUrl,
              detail: 'high',
            },
          },
        ],
      },
    ];

    const response = await this.client.invoke(messages, {
      model: 'doubao-seed-1-6-vision-250815',
      temperature: 0.7,
    });

    return {
      description: response.content,
    };
  }
}
