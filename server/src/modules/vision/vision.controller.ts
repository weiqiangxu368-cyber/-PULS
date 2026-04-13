import { Controller, Post, Body } from '@nestjs/common';
import { VisionService } from './vision.service';

@Controller('vision')
export class VisionController {
  constructor(private readonly visionService: VisionService) {}

  @Post('analyze')
  async analyzeImage(@Body() body: { imageUrl: string; prompt: string }) {
    const { imageUrl, prompt } = body;
    const result = await this.visionService.analyzeImage(imageUrl, prompt);
    return {
      code: 200,
      msg: 'success',
      data: result,
    };
  }
}
