import Taro from '@tarojs/taro';
import { useCallback, useState } from 'react';

/**
 * 下拉刷新 Hook
 * 
 * 使用示例：
 * const { refreshing, onRefresh } = usePageRefresh(async () => {
 *   await fetchData();
 * });
 * 
 * // 在页面中会自动触发 onRefresh
 */
export function usePageRefresh(
  refreshCallback: () => Promise<void> | void
) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    if (refreshing) return;
    
    setRefreshing(true);
    try {
      await refreshCallback();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
      Taro.stopPullDownRefresh();
    }
  }, [refreshCallback, refreshing]);

  // 绑定下拉刷新事件
  Taro.usePullDownRefresh(() => {
    onRefresh();
  });

  return {
    refreshing,
    onRefresh,
  };
}

/**
 * 页面加载状态 Hook
 * 
 * 使用示例：
 * const { loading, error, run } = useLoading(async () => {
 *   const data = await fetchData();
 *   return data;
 * });
 */
export function useLoading<T = any>(
  task: () => Promise<T>
) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const run = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await task();
      setLoading(false);
      return result;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  }, [task]);

  return {
    loading,
    error,
    run,
  };
}

export default {
  usePageRefresh,
  useLoading,
};
