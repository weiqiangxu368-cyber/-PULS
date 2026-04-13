import { Injectable, Inject, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);

  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  /**
   * 获取缓存
   */
  async get<T>(key: string): Promise<T | undefined> {
    try {
      return await this.cacheManager.get<T>(key);
    } catch (error: any) {
      this.logger.error(`Get cache error: ${error.message}`);
      return undefined;
    }
  }

  /**
   * 设置缓存
   */
  async set<T>(key: string, value: T, ttl?: number): Promise<void> {
    try {
      // ttl 单位是毫秒
      await this.cacheManager.set(key, value, ttl ? ttl * 1000 : 0);
    } catch (error: any) {
      this.logger.error(`Set cache error: ${error.message}`);
    }
  }

  /**
   * 删除缓存
   */
  async del(key: string): Promise<void> {
    try {
      await this.cacheManager.del(key);
    } catch (error: any) {
      this.logger.error(`Delete cache error: ${error.message}`);
    }
  }

  /**
   * 清除所有缓存
   */
  async reset(): Promise<void> {
    try {
      await (this.cacheManager as any).reset();
    } catch (error: any) {
      this.logger.error(`Reset cache error: ${error.message}`);
    }
  }

  /**
   * 生成缓存 Key
   */
  buildKey(prefix: string, ...params: any[]): string {
    return `${prefix}:${params.join(':')}`;
  }
}
