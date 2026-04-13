import { Injectable } from '@nestjs/common';
import { CacheService } from './cache.service';

/**
 * 缓存键常量
 */
export const CACHE_KEYS = {
  // 学生简历
  STUDENT_PROFILE: 'student:profile',
  // 职位列表
  JOB_LIST: 'job:list',
  // 企业信息
  ENTERPRISE_INFO: 'enterprise:info',
  // 统计数据
  STATISTICS: 'statistics',
  // 字典数据
  DICTIONARY: 'dict',
} as const;

/**
 * 缓存TTL常量（秒）
 */
export const CACHE_TTL = {
  // 简历数据：5分钟
  STUDENT_PROFILE: 300,
  // 职位列表：10分钟
  JOB_LIST: 600,
  // 企业信息：30分钟
  ENTERPRISE_INFO: 1800,
  // 统计数据：1小时
  STATISTICS: 3600,
  // 字典数据：2小时
  DICTIONARY: 7200,
} as const;

/**
 * 缓存助手服务
 * 提供业务级的缓存操作
 */
@Injectable()
export class CacheHelperService {
  constructor(private readonly cacheService: CacheService) {}

  /**
   * 缓存学生简历
   */
  async cacheStudentProfile(studentId: number, profile: any): Promise<void> {
    await this.cacheService.set(String(studentId), profile, {
      prefix: CACHE_KEYS.STUDENT_PROFILE,
      ttl: CACHE_TTL.STUDENT_PROFILE,
    });
  }

  /**
   * 获取缓存的学生简历
   */
  async getCachedStudentProfile(studentId: number): Promise<any | undefined> {
    return this.cacheService.get(String(studentId), {
      prefix: CACHE_KEYS.STUDENT_PROFILE,
    });
  }

  /**
   * 清除学生简历缓存
   */
  async invalidateStudentProfile(studentId: number): Promise<void> {
    await this.cacheService.del(String(studentId), {
      prefix: CACHE_KEYS.STUDENT_PROFILE,
    });
  }

  /**
   * 缓存职位列表
   */
  async cacheJobList(queryKey: string, jobs: any[]): Promise<void> {
    await this.cacheService.set(queryKey, jobs, {
      prefix: CACHE_KEYS.JOB_LIST,
      ttl: CACHE_TTL.JOB_LIST,
    });
  }

  /**
   * 获取缓存的职位列表
   */
  async getCachedJobList(queryKey: string): Promise<any[] | undefined> {
    return this.cacheService.get(queryKey, {
      prefix: CACHE_KEYS.JOB_LIST,
    });
  }

  /**
   * 清除职位列表缓存
   */
  async invalidateJobList(): Promise<void> {
    // 清除所有职位列表缓存
    const stats = this.cacheService.getStats();
    const jobKeys = stats.keys.filter(key => key.startsWith(CACHE_KEYS.JOB_LIST));
    for (const key of jobKeys) {
      await this.cacheService.del(key.replace(`${CACHE_KEYS.JOB_LIST}:`, ''), {
        prefix: CACHE_KEYS.JOB_LIST,
      });
    }
  }

  /**
   * 缓存统计数据
   */
  async cacheStatistics(key: string, data: any): Promise<void> {
    await this.cacheService.set(key, data, {
      prefix: CACHE_KEYS.STATISTICS,
      ttl: CACHE_TTL.STATISTICS,
    });
  }

  /**
   * 获取缓存的统计数据
   */
  async getCachedStatistics(key: string): Promise<any | undefined> {
    return this.cacheService.get(key, {
      prefix: CACHE_KEYS.STATISTICS,
    });
  }
}
