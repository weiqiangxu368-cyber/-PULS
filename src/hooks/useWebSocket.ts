/**
 * WebSocket 连接 Hook
 * 用于实时推送排队叫号、消息通知等
 */
import { useEffect, useRef, useCallback, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import Taro from '@tarojs/taro';

interface QueueUpdateMessage {
  type: 'called' | 'next' | 'completed' | 'cancelled' | 'status_update';
  jobfairId: number;
  enterpriseId: number;
  enterpriseName: string;
  boothNumber: string;
  currentNumber: number;
  queueNumber?: number;
  studentId?: number;
  waitingCount: number;
  message: string;
  timestamp: string;
}

interface UseWebSocketOptions {
  url?: string;
  autoConnect?: boolean;
  onQueueUpdate?: (data: QueueUpdateMessage) => void;
  onMyTurn?: (data: QueueUpdateMessage) => void;
  onAnnouncement?: (data: { message: string; timestamp: string }) => void;
  onPersonalMessage?: (data: { title: string; content: string; timestamp: string }) => void;
}

interface WebSocketState {
  connected: boolean;
  error: string | null;
}

/**
 * WebSocket Hook
 * 
 * 使用示例:
 * ```tsx
 * const { connected, joinJobfair, subscribeQueue } = useWebSocket({
 *   onQueueUpdate: (data) => console.log('排队更新', data),
 *   onMyTurn: (data) => Taro.showToast({ title: '轮到你了！', icon: 'none' }),
 * });
 * ```
 */
export function useWebSocket(options: UseWebSocketOptions = {}) {
  const {
    url = 'http://localhost:3000/queue',
    autoConnect = true,
    onQueueUpdate,
    onMyTurn,
    onAnnouncement,
    onPersonalMessage,
  } = options;

  const socketRef = useRef<Socket | null>(null);
  const [state, setState] = useState<WebSocketState>({
    connected: false,
    error: null,
  });

  // 连接WebSocket
  const connect = useCallback(() => {
    if (socketRef.current?.connected) {
      return;
    }

    // H5端使用WebSocket，小程序端使用轮询
    const isH5 = Taro.getEnv() === Taro.ENV_TYPE.WEB;

    if (!isH5) {
      console.log('[WebSocket] 小程序环境暂不支持WebSocket，使用轮询模式');
      return;
    }

    console.log('[WebSocket] 连接中...', url);

    const socket = io(url, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('[WebSocket] 连接成功');
      setState({ connected: true, error: null });
    });

    socket.on('disconnect', (reason) => {
      console.log('[WebSocket] 断开连接:', reason);
      setState({ connected: false, error: null });
    });

    socket.on('connect_error', (error) => {
      console.error('[WebSocket] 连接错误:', error);
      setState({ connected: false, error: error.message });
    });

    // 排队状态更新
    socket.on('queue_update', (data: QueueUpdateMessage) => {
      console.log('[WebSocket] 排队更新:', data);
      onQueueUpdate?.(data);
    });

    // 轮到我了
    socket.on('my_turn', (data: QueueUpdateMessage) => {
      console.log('[WebSocket] 轮到我了:', data);
      // 震动提醒
      Taro.vibrateShort({ type: 'heavy' });
      // 弹窗提醒
      Taro.showModal({
        title: '轮到你了！',
        content: data.message,
        showCancel: false,
        confirmText: '知道了',
      });
      onMyTurn?.(data);
    });

    // 招聘会公告
    socket.on('announcement', (data: { message: string; timestamp: string }) => {
      console.log('[WebSocket] 公告:', data);
      Taro.showToast({
        title: data.message,
        icon: 'none',
        duration: 3000,
      });
      onAnnouncement?.(data);
    });

    // 个人消息
    socket.on('personal_message', (data: { title: string; content: string; timestamp: string }) => {
      console.log('[WebSocket] 个人消息:', data);
      onPersonalMessage?.(data);
    });

    socketRef.current = socket;
  }, [url, onQueueUpdate, onMyTurn, onAnnouncement, onPersonalMessage]);

  // 断开连接
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      socketRef.current = null;
      setState({ connected: false, error: null });
    }
  }, []);

  // 加入招聘会频道
  const joinJobfair = useCallback((jobfairId: number, userId: number, role: string) => {
    if (!socketRef.current?.connected) {
      console.warn('[WebSocket] 未连接，无法加入招聘会');
      return;
    }
    console.log('[WebSocket] 加入招聘会:', jobfairId);
    socketRef.current.emit('join_jobfair', { jobfairId, userId, role });
  }, []);

  // 加入企业管理频道（企业端使用）
  const joinEnterprise = useCallback((enterpriseId: number, jobfairId: number) => {
    if (!socketRef.current?.connected) {
      console.warn('[WebSocket] 未连接，无法加入企业频道');
      return;
    }
    console.log('[WebSocket] 加入企业频道:', enterpriseId);
    socketRef.current.emit('join_enterprise', { enterpriseId, jobfairId });
  }, []);

  // 订阅企业排队状态
  const subscribeQueue = useCallback((enterpriseId: number) => {
    if (!socketRef.current?.connected) {
      console.warn('[WebSocket] 未连接，无法订阅排队');
      return;
    }
    console.log('[WebSocket] 订阅排队:', enterpriseId);
    socketRef.current.emit('subscribe_queue', { enterpriseId });
  }, []);

  // 企业叫号
  const callNext = useCallback((enterpriseId: number, jobfairId: number) => {
    if (!socketRef.current?.connected) {
      console.warn('[WebSocket] 未连接，无法叫号');
      return;
    }
    console.log('[WebSocket] 叫号:', enterpriseId);
    socketRef.current.emit('call_next', { enterpriseId, jobfairId });
  }, []);

  // 自动连接
  useEffect(() => {
    if (autoConnect) {
      connect();
    }
    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    joinJobfair,
    joinEnterprise,
    subscribeQueue,
    callNext,
  };
}

export type { QueueUpdateMessage };
