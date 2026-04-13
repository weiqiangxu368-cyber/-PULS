import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

/**
 * 客户端连接信息
 */
interface ClientInfo {
  socketId: string;
  userId?: number;
  role?: string;
  jobfairId?: number;
  enterpriseId?: number;
  rooms: string[];
}

/**
 * 排队状态更新消息
 */
export interface QueueUpdateMessage {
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

/**
 * 招聘会排队WebSocket网关
 * 支持实时叫号、状态推送
 */
@WebSocketGateway({
  cors: {
    origin: '*',
    credentials: true,
  },
  namespace: '/queue',
})
export class QueueGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(QueueGateway.name);
  private clients: Map<string, ClientInfo> = new Map();

  // 企业排队状态缓存（内存，可替换为Redis）
  private enterpriseQueues: Map<string, {
    currentNumber: number;
    totalWaiting: number;
    avgWaitTime: number;
  }> = new Map();

  handleConnection(client: Socket) {
    const clientId = client.id;
    this.clients.set(clientId, {
      socketId: clientId,
      rooms: [],
    });
    this.logger.log(`客户端连接: ${clientId}, 当前连接数: ${this.clients.size}`);
  }

  handleDisconnect(client: Socket) {
    const clientId = client.id;
    const clientInfo = this.clients.get(clientId);
    
    if (clientInfo) {
      // 离开所有房间
      clientInfo.rooms.forEach(room => {
        client.leave(room);
      });
      this.clients.delete(clientId);
    }
    
    this.logger.log(`客户端断开: ${clientId}, 当前连接数: ${this.clients.size}`);
  }

  /**
   * 学生加入招聘会排队频道
   */
  @SubscribeMessage('join_jobfair')
  handleJoinJobfair(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { jobfairId: number; userId: number; role: string },
  ) {
    const roomName = `jobfair:${data.jobfairId}`;
    client.join(roomName);
    
    const clientInfo = this.clients.get(client.id);
    if (clientInfo) {
      clientInfo.userId = data.userId;
      clientInfo.role = data.role;
      clientInfo.jobfairId = data.jobfairId;
      if (!clientInfo.rooms.includes(roomName)) {
        clientInfo.rooms.push(roomName);
      }
    }

    this.logger.log(`用户 ${data.userId} 加入招聘会 ${data.jobfairId}`);
    
    return { success: true, message: `已加入招聘会频道 ${data.jobfairId}` };
  }

  /**
   * 企业加入自己的排队管理频道
   */
  @SubscribeMessage('join_enterprise')
  handleJoinEnterprise(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { enterpriseId: number; jobfairId: number },
  ) {
    const roomName = `enterprise:${data.enterpriseId}`;
    client.join(roomName);
    
    const clientInfo = this.clients.get(client.id);
    if (clientInfo) {
      clientInfo.enterpriseId = data.enterpriseId;
      clientInfo.jobfairId = data.jobfairId;
      if (!clientInfo.rooms.includes(roomName)) {
        clientInfo.rooms.push(roomName);
      }
    }

    this.logger.log(`企业 ${data.enterpriseId} 加入排队管理频道`);
    
    return { success: true, message: `已加入企业频道 ${data.enterpriseId}` };
  }

  /**
   * 学生订阅特定企业的排队状态
   */
  @SubscribeMessage('subscribe_queue')
  handleSubscribeQueue(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { enterpriseId: number },
  ) {
    const roomName = `queue:${data.enterpriseId}`;
    client.join(roomName);
    
    const clientInfo = this.clients.get(client.id);
    if (clientInfo && !clientInfo.rooms.includes(roomName)) {
      clientInfo.rooms.push(roomName);
    }

    // 返回当前排队状态
    const queueStatus = this.enterpriseQueues.get(roomName) || {
      currentNumber: 0,
      totalWaiting: 0,
      avgWaitTime: 5,
    };

    return { success: true, data: queueStatus };
  }

  /**
   * 企业叫号
   */
  @SubscribeMessage('call_next')
  handleCallNext(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { enterpriseId: number; jobfairId: number },
  ) {
    this.logger.log(`企业 ${data.enterpriseId} 叫号`);
    
    // 模拟叫号逻辑（实际应该从数据库获取）
    const roomName = `queue:${data.enterpriseId}`;
    const queueStatus = this.enterpriseQueues.get(roomName) || {
      currentNumber: 0,
      totalWaiting: 0,
      avgWaitTime: 5,
    };
    
    const nextNumber = queueStatus.currentNumber + 1;
    queueStatus.currentNumber = nextNumber;
    queueStatus.totalWaiting = Math.max(0, queueStatus.totalWaiting - 1);
    this.enterpriseQueues.set(roomName, queueStatus);

    // 广播叫号消息给所有订阅该企业的学生
    const message: QueueUpdateMessage = {
      type: 'called',
      jobfairId: data.jobfairId,
      enterpriseId: data.enterpriseId,
      enterpriseName: '',
      boothNumber: '',
      currentNumber: nextNumber,
      waitingCount: queueStatus.totalWaiting,
      message: `请 ${nextNumber} 号同学到展位面试`,
      timestamp: new Date().toISOString(),
    };

    // 发送给订阅该企业排队的所有人
    this.server.to(roomName).emit('queue_update', message);
    
    // 发送给整个招聘会频道（大厅显示）
    this.server.to(`jobfair:${data.jobfairId}`).emit('queue_update', message);

    return { success: true, data: { currentNumber: nextNumber } };
  }

  /**
   * 更新排队状态（供其他服务调用）
   */
  broadcastQueueUpdate(message: QueueUpdateMessage) {
    // 发送给订阅该企业排队的所有人
    this.server.to(`queue:${message.enterpriseId}`).emit('queue_update', message);
    
    // 发送给整个招聘会频道
    this.server.to(`jobfair:${message.jobfairId}`).emit('queue_update', message);
    
    this.logger.log(`广播排队更新: 企业${message.enterpriseId}, 类型${message.type}`);
  }

  /**
   * 发送给特定用户
   */
  sendToUser(userId: number, event: string, data: any) {
    // 找到该用户的所有连接
    this.clients.forEach((clientInfo, socketId) => {
      if (clientInfo.userId === userId) {
        this.server.to(socketId).emit(event, data);
      }
    });
  }

  /**
   * 广播招聘会公告
   */
  broadcastAnnouncement(jobfairId: number, message: string) {
    this.server.to(`jobfair:${jobfairId}`).emit('announcement', {
      message,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * 获取连接统计
   */
  getStats() {
    return {
      totalConnections: this.clients.size,
      jobfairConnections: {} as Record<number, number>,
    };
  }
}
