import {
  Injectable,
  Inject,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

export interface CacheOptions {
  /** 缓存 key */
  key: string;
  /** 缓存 TTL（秒） */
  ttl?: number;
  /** 是否启用缓存 */
  enabled?: boolean;
}

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    // GET 请求才缓存
    if (method !== 'GET') {
      return next.handle();
    }

    const cacheKey = `http:${url}`;

    try {
      const cachedData = await this.cacheManager.get(cacheKey);
      if (cachedData) {
        console.log(`[Cache HIT] ${method} ${url}`);
        return of(cachedData);
      }

      console.log(`[Cache MISS] ${method} ${url}`);
      return next.handle().pipe(
        tap(async (data) => {
          // 缓存响应数据，默认 5 分钟
          await this.cacheManager.set(cacheKey, data, 5 * 60 * 1000);
        }),
      );
    } catch (error) {
      console.error(`[Cache Error] ${error.message}`);
      return next.handle();
    }
  }
}
