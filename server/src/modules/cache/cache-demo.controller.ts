import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import { CacheInterceptor } from './cache.interceptor';

@Controller('cache-demo')
@UseInterceptors(CacheInterceptor)
export class CacheDemoController {
  /**
   * GET 请求会被自动缓存
   * 相同 URL 的请求在 5 分钟内会命中缓存
   */
  @Get('list')
  async getList() {
    console.log('[CacheDemo] Fetching fresh data...');
    return {
      code: 200,
      data: {
        items: ['item1', 'item2', 'item3'],
        timestamp: Date.now(),
      },
    };
  }

  /**
   * 带参数的缓存示例
   */
  @Get('detail/:id')
  async getDetail(@Param('id') id: string) {
    console.log(`[CacheDemo] Fetching detail for id: ${id}`);
    return {
      code: 200,
      data: {
        id,
        name: `Item ${id}`,
        description: 'Cached item detail',
        timestamp: Date.now(),
      },
    };
  }
}
