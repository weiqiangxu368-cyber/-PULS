import { Module, Global } from '@nestjs/common';
import { CacheModule as NestCacheModule } from '@nestjs/cache-manager';
import { CacheService } from './cache.service';
import { CacheInterceptor } from './cache.interceptor';
import { CacheDemoController } from './cache-demo.controller';

@Global()
@Module({
  imports: [
    NestCacheModule.register({
      ttl: 600, // 默认 TTL 600 秒
      max: 1000, // 最大缓存数量
    }),
  ],
  controllers: [CacheDemoController],
  providers: [CacheService, CacheInterceptor],
  exports: [CacheService, CacheInterceptor, NestCacheModule],
})
export class CacheModule {}
