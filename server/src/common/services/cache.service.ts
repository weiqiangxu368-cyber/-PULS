import { Injectable, Logger } from '@nestjs/common';

/**
 * 缓存项
 */
interface CacheItem<T> {
  value: T;
  expireAt: number;
  createdAt: number;
}

/**
 * 缓存配置
 */
export interface CacheOptions {
  ttl?: number; // 过期时间（秒），默认10分钟
  prefix?: string; // 缓存键前缀
}

/**
 * 缓存服务（内存实现，可升级为Redis）
 * 用于缓存热点数据，提升性能
 */
@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private readonly cache = new Map<string, CacheItem<any>>();
  private readonly defaultTTL = 600; // 默认10分钟

  constructor() {
    // 每分钟清理过期缓存
    setInterval(() => this.cleanup(), 60000);
  }

  /**
   * 设置缓存
   */
  async set<T>(key: string, value: T, options: CacheOptions = {}): Promise<void> {
    const ttl = options.ttl || this.defaultTTL;
    const prefix = options.prefix || '';
    const fullKey = `${prefix}:${key}`;
    const now = Date.now();

    this.cache.set(fullKey, {
      value,
      expireAt: now + ttl * 1000,
      createdAt: now,
    });

    this.logger.debug(`[Cache] SET ${fullKey}, TTL: ${ttl}s`);
  }

  /**
   * 获取缓存
   */
  async get<T>(key: string, options: CacheOptions = {}): Promise<T | undefined> {
    const prefix = options.prefix || '';
    const fullKey = `${prefix}:${key}`;
    const item = this.cache.get(fullKey);

    if (!item) {
      this.logger.debug(`[Cache] MISS ${fullKey}`);
      return undefined;
    }

    // 检查是否过期
    if (Date.now() > item.expireAt) {
      this.cache.delete(fullKey);
      this.logger.debug(`[Cache] EXPIRED ${fullKey}`);
      return undefined;
    }

    this.logger.debug(`[Cache] HIT ${fullKey}`);
    return item.value as T;
  }

  /**
   * 删除缓存
   */
  async del(key: string, options: CacheOptions = {}): Promise<void> {
    const prefix = options.prefix || '';
    const fullKey = `${prefix}:${key}`;
    this.cache.delete(fullKey);
    this.logger.debug(`[Cache] DEL ${fullKey}`);
  }

  /**
   * 检查缓存是否存在
   */
  async has(key: string, options: CacheOptions = {}): Promise<boolean> {
    const prefix = options.prefix || '';
    const fullKey = `${prefix}:${key}`;
    const item = this.cache.get(fullKey);

    if (!item) {
      return false;
    }

    // 检查是否过期
    if (Date.now() > item.expireAt) {
      this.cache.delete(fullKey);
      return false;
    }

    return true;
  }

  /**
   * 清空所有缓存
   */
  async flush(): Promise<void> {
    this.cache.clear();
    this.logger.log('[Cache] FLUSH all cache');
  }

  /**
   * 获取缓存统计信息
   */
  getStats(): {
    size: number;
    keys: string[];
  } {
    const keys = Array.from(this.cache.keys());
    return {
      size: this.cache.size,
      keys,
    };
  }

  /**
   * 清理过期缓存
   */
  private cleanup(): void {
    const now = Date.now();
    let cleaned = 0;

    this.cache.forEach((item, key) => {
      if (now > item.expireAt) {
        this.cache.delete(key);
        cleaned++;
      }
    });

    if (cleaned > 0) {
      this.logger.debug(`[Cache] Cleaned ${cleaned} expired items`);
    }
  }
}

/**
 * 缓存装饰器
 * 自动缓存方法返回值
 */
export function Cacheable(options: CacheOptions = {}) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;
    const cacheService = new CacheService();

    descriptor.value = async function (...args: any[]) {
      const cacheKey = `${propertyKey}:${JSON.stringify(args)}`;
      
      // 尝试从缓存获取
      const cached = await cacheService.get(cacheKey, options);
      if (cached !== undefined) {
        return cached;
      }

      // 执行原方法
      const result = await originalMethod.apply(this, args);
      
      // 缓存结果
      await cacheService.set(cacheKey, result, options);
      
      return result;
    };

    return descriptor;
  };
}
