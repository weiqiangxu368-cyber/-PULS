import { Injectable, Logger } from '@nestjs/common';
import { QueueGateway, QueueUpdateMessage } from './queue.gateway';

/**
 * 排队服务
 * 处理排队业务逻辑，通过WebSocket推送状态
 */
@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);

  constructor(private readonly queueGateway: QueueGateway) {}

  /**
   * 叫号通知
   */
  notifyCalled(
    jobfairId: number,
    enterpriseId: number,
    enterpriseName: string,
    boothNumber: string,
    queueNumber: number,
    studentId: number,
    waitingCount: number,
  ) {
    const message: QueueUpdateMessage = {
      type: 'called',
      jobfairId,
      enterpriseId,
      enterpriseName,
      boothNumber,
      currentNumber: queueNumber,
      queueNumber,
      studentId,
      waitingCount,
      message: `请 ${queueNumber} 号同学到 ${boothNumber} 展位面试`,
      timestamp: new Date().toISOString(),
    };

    this.queueGateway.broadcastQueueUpdate(message);
    
    // 专门通知被叫号的学生
    this.queueGateway.sendToUser(studentId, 'my_turn', {
      ...message,
      urgent: true,
    });

    this.logger.log(`叫号通知: 学生${studentId}, 号码${queueNumber}, 企业${enterpriseName}`);
  }

  /**
   * 面试完成通知
   */
  notifyCompleted(
    jobfairId: number,
    enterpriseId: number,
    enterpriseName: string,
    queueNumber: number,
    studentId: number,
  ) {
    const message: QueueUpdateMessage = {
      type: 'completed',
      jobfairId,
      enterpriseId,
      enterpriseName,
      boothNumber: '',
      currentNumber: queueNumber,
      queueNumber,
      studentId,
      waitingCount: 0,
      message: `${queueNumber} 号面试已完成`,
      timestamp: new Date().toISOString(),
    };

    this.queueGateway.broadcastQueueUpdate(message);
    this.logger.log(`面试完成: 学生${studentId}, 号码${queueNumber}`);
  }

  /**
   * 取消排队通知
   */
  notifyCancelled(
    jobfairId: number,
    enterpriseId: number,
    queueNumber: number,
    studentId: number,
  ) {
    const message: QueueUpdateMessage = {
      type: 'cancelled',
      jobfairId,
      enterpriseId,
      enterpriseName: '',
      boothNumber: '',
      currentNumber: 0,
      queueNumber,
      studentId,
      waitingCount: 0,
      message: `${queueNumber} 号已取消排队`,
      timestamp: new Date().toISOString(),
    };

    this.queueGateway.broadcastQueueUpdate(message);
    this.logger.log(`取消排队: 学生${studentId}, 号码${queueNumber}`);
  }

  /**
   * 状态更新通知
   */
  notifyStatusUpdate(
    jobfairId: number,
    enterpriseId: number,
    enterpriseName: string,
    boothNumber: string,
    currentNumber: number,
    waitingCount: number,
  ) {
    const message: QueueUpdateMessage = {
      type: 'status_update',
      jobfairId,
      enterpriseId,
      enterpriseName,
      boothNumber,
      currentNumber,
      waitingCount,
      message: `当前叫号 ${currentNumber}，前方等待 ${waitingCount} 人`,
      timestamp: new Date().toISOString(),
    };

    this.queueGateway.broadcastQueueUpdate(message);
  }

  /**
   * 广播招聘会公告
   */
  broadcastAnnouncement(jobfairId: number, message: string) {
    this.queueGateway.broadcastAnnouncement(jobfairId, message);
    this.logger.log(`招聘会公告: ${jobfairId} - ${message}`);
  }

  /**
   * 发送个人消息通知
   */
  sendPersonalMessage(userId: number, title: string, content: string) {
    this.queueGateway.sendToUser(userId, 'personal_message', {
      title,
      content,
      timestamp: new Date().toISOString(),
    });
  }
}
