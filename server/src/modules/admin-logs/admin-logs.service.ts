import { Injectable } from '@nestjs/common';

/**
 * 管理员端系统日志服务
 */

interface LogQuery {
  type: string;
  dateRange: string;
  page: number;
  pageSize: number;
}

@Injectable()
export class AdminLogsService {
  /**
   * 获取日志列表
   */
  async getLogs(query: LogQuery) {
    const { type, page, pageSize } = query;

    // 模拟数据
    const allLogs = [
      {
        id: 1,
        type: 'operation',
        level: 'info',
        userId: 1,
        username: '管理员',
        action: '审核通过',
        module: '企业管理',
        detail: '审核通过了企业"科技有限公司"的认证申请',
        ip: '192.168.1.100',
        device: 'Chrome / Windows',
        createdAt: '2024-03-20 15:30:00'
      },
      {
        id: 2,
        type: 'login',
        level: 'info',
        userId: 2,
        username: '张三',
        action: '登录成功',
        module: '系统登录',
        detail: '用户登录成功',
        ip: '192.168.1.101',
        device: 'Safari / macOS',
        createdAt: '2024-03-20 15:25:00'
      },
      {
        id: 3,
        type: 'error',
        level: 'error',
        action: '接口异常',
        module: '简历服务',
        detail: '简历导出接口超时，错误码：504',
        ip: '127.0.0.1',
        device: 'Server',
        createdAt: '2024-03-20 15:20:00'
      },
      {
        id: 4,
        type: 'operation',
        level: 'warning',
        userId: 1,
        username: '管理员',
        action: '删除数据',
        module: '学生管理',
        detail: '批量删除了5条重复学生数据',
        ip: '192.168.1.100',
        device: 'Chrome / Windows',
        createdAt: '2024-03-20 15:15:00'
      },
      {
        id: 5,
        type: 'login',
        level: 'warning',
        userId: 3,
        username: '李四',
        action: '登录失败',
        module: '系统登录',
        detail: '密码错误，连续失败3次',
        ip: '192.168.1.102',
        device: 'WeChat / Android',
        createdAt: '2024-03-20 15:10:00'
      }
    ];

    // 根据类型筛选
    let filteredLogs = allLogs;
    if (type !== 'all') {
      filteredLogs = allLogs.filter(log => log.type === type);
    }

    // 分页
    const startIndex = (page - 1) * pageSize;
    const paginatedLogs = filteredLogs.slice(startIndex, startIndex + pageSize);

    return {
      code: 200,
      msg: 'success',
      data: {
        list: paginatedLogs,
        total: filteredLogs.length,
        stats: {
          total: 156,
          operation: 89,
          login: 45,
          error: 22
        }
      }
    };
  }

  /**
   * 导出日志
   */
  async exportLogs(type: string, dateRange: string) {
    // 实际项目中这里应该生成Excel或CSV文件
    return {
      code: 200,
      msg: '导出成功',
      data: {
        downloadUrl: '/uploads/logs_export.xlsx'
      }
    };
  }
}
