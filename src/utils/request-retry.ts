import Taro from '@tarojs/taro';
import { Network } from '@/network';

/**
 * 重试配置
 */
interface RetryConfig {
  /**
   * 最大重试次数
   */
  maxRetries?: number;
  /**
   * 重试延迟（毫秒）
   */
  retryDelay?: number;
  /**
   * 重试延迟递增倍数
   */
  retryMultiplier?: number;
  /**
   * 最大延迟时间（毫秒）
   */
  maxDelay?: number;
  /**
   * 需要重试的错误码
   */
  retryStatusCodes?: number[];
  /**
   * 需要重试的错误消息关键词
   */
  retryErrorMessages?: string[];
  /**
   * 重试前回调
   */
  onRetry?: (attempt: number, error: any) => void;
  /**
   * 重试失败回调
   */
  onFailed?: (error: any) => void;
}

const DEFAULT_CONFIG: Required<RetryConfig> = {
  maxRetries: 3,
  retryDelay: 1000,
  retryMultiplier: 2,
  maxDelay: 10000,
  retryStatusCodes: [408, 429, 500, 502, 503, 504],
  retryErrorMessages: ['timeout', 'network', 'ECONNRESET', 'ENOTFOUND'],
  onRetry: () => {},
  onFailed: () => {},
};

/**
 * 判断是否需要重试
 */
const shouldRetry = (error: any, config: Required<RetryConfig>): boolean => {
  // HTTP 状态码判断
  const statusCode = error?.statusCode || error?.status;
  if (statusCode && config.retryStatusCodes.includes(statusCode)) {
    return true;
  }

  // 错误消息判断
  const errorMessage = error?.message || error?.errMsg || '';
  if (config.retryErrorMessages.some(msg => 
    errorMessage.toLowerCase().includes(msg.toLowerCase())
  )) {
    return true;
  }

  return false;
};

/**
 * 计算延迟时间（指数退避）
 */
const calculateDelay = (attempt: number, config: Required<RetryConfig>): number => {
  const delay = config.retryDelay * Math.pow(config.retryMultiplier, attempt);
  return Math.min(delay, config.maxDelay);
};

/**
 * 带重试机制的网络请求
 * 
 * 使用示例：
 * const data = await requestWithRetry({
 *   url: '/api/jobs',
 *   method: 'GET',
 * }, {
 *   maxRetries: 3,
 *   onRetry: (attempt, error) => {
 *     console.log(`第 ${attempt} 次重试...`);
 *   },
 * });
 */
export async function requestWithRetry<T = any>(
  options: Taro.request.Option,
  retryConfig: RetryConfig = {}
): Promise<T> {
  const config = { ...DEFAULT_CONFIG, ...retryConfig };
  let lastError: any;

  for (let attempt = 0; attempt <= config.maxRetries; attempt++) {
    try {
      const response = await Network.request(options);
      return response as T;
    } catch (error: any) {
      lastError = error;

      // 最后一次尝试不再重试
      if (attempt === config.maxRetries) {
        break;
      }

      // 判断是否需要重试
      if (!shouldRetry(error, config)) {
        throw error;
      }

      // 回调通知
      config.onRetry(attempt + 1, error);

      // 等待延迟后重试
      const delay = calculateDelay(attempt, config);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }

  // 所有重试都失败
  config.onFailed(lastError);
  throw lastError;
}

/**
 * 带重试机制的 GET 请求
 */
export async function getWithRetry<T = any>(
  url: string,
  data?: any,
  retryConfig?: RetryConfig
): Promise<T> {
  return requestWithRetry<T>(
    { url, method: 'GET', data },
    retryConfig
  );
}

/**
 * 带重试机制的 POST 请求
 */
export async function postWithRetry<T = any>(
  url: string,
  data?: any,
  retryConfig?: RetryConfig
): Promise<T> {
  return requestWithRetry<T>(
    { url, method: 'POST', data },
    retryConfig
  );
}

/**
 * 批量请求（支持并发控制）
 * 
 * 使用示例：
 * const results = await batchRequest(
 *   ['/api/jobs', '/api/companies', '/api/messages'],
 *   { concurrency: 2 }
 * );
 */
export async function batchRequest<T = any>(
  urls: string[],
  options: {
    method?: 'GET' | 'POST';
    concurrency?: number;
    retryConfig?: RetryConfig;
  } = {}
): Promise<T[]> {
  const { method = 'GET', concurrency = 3, retryConfig } = options;
  const results: T[] = [];

  // 分批执行
  for (let i = 0; i < urls.length; i += concurrency) {
    const batch = urls.slice(i, i + concurrency);
    const batchResults = await Promise.all(
      batch.map(url => 
        requestWithRetry<T>({ url, method }, retryConfig)
          .catch(error => {
            console.error(`请求失败: ${url}`, error);
            return null as T;
          })
      )
    );
    results.push(...batchResults);
  }

  return results;
}

/**
 * 网络状态检测
 */
export async function checkNetworkStatus(): Promise<{
  connected: boolean;
  type?: string;
}> {
  try {
    const networkType = await Taro.getNetworkType();
    return {
      connected: networkType.networkType !== 'none',
      type: networkType.networkType,
    };
  } catch {
    return { connected: false };
  }
}

/**
 * 离线提示
 */
export function showOfflineToast(): void {
  Taro.showToast({
    title: '网络连接已断开',
    icon: 'none',
    duration: 2000,
  });
}

export default {
  requestWithRetry,
  getWithRetry,
  postWithRetry,
  batchRequest,
  checkNetworkStatus,
  showOfflineToast,
};
