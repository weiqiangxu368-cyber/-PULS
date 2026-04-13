# 监控系统集成指南

## 一、APM性能监控

### 集成Elastic APM

```bash
pnpm add elastic-apm-node
```

```typescript
// server/src/main.ts
import * as apm from 'elastic-apm-node';

apm.start({
  serviceName: 'employment-platform',
  serverUrl: process.env.APM_SERVER_URL,
  environment: process.env.NODE_ENV,
});
```

### 性能指标

- **响应时间**: P95 < 100ms, P99 < 500ms
- **错误率**: < 1%
- **吞吐量**: > 100 req/s
- **CPU使用率**: < 70%
- **内存使用率**: < 80%

## 二、错误追踪

### 集成Sentry

```bash
pnpm add @sentry/node @sentry/tracing
```

```typescript
// server/src/main.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1, // 10%的事务追踪
});
```

### 错误捕获

```typescript
// 全局异常过滤器
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    // 发送到Sentry
    Sentry.captureException(exception);

    // 返回错误响应
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status = exception instanceof HttpException ? exception.getStatus() : 500;

    response.status(status).json({
      code: status,
      message: '服务器错误',
      timestamp: new Date().toISOString(),
    });
  }
}
```

## 三、日志管理

### 统一日志格式

```typescript
import { Logger } from '@nestjs/common';

const logger = new Logger('AppService');

logger.log('操作成功', { userId: 123, action: 'login' });
logger.warn('警告信息', { reason: 'rate_limit' });
logger.error('错误信息', { error: err.message, stack: err.stack });
```

### JSON日志格式

```json
{
  "level": "info",
  "message": "操作成功",
  "timestamp": "2025-03-29T10:00:00.000Z",
  "context": "AppService",
  "data": {
    "userId": 123,
    "action": "login"
  }
}
```

## 四、健康检查

```typescript
// server/src/health/health.controller.ts
@Controller('health')
export class HealthController {
  constructor(private health: HealthCheckService) {}

  @Get()
  @HealthCheck()
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
    ]);
  }
}
```

## 五、告警配置

### 关键指标告警

- 错误率 > 5%
- 响应时间 P95 > 1s
- CPU > 90%
- 内存 > 90%
- 磁盘 > 85%

### 告警渠道

- 邮件通知
- 钉钉机器人
- 短信通知

---

> **目标**: 
> - 性能监控覆盖率 100%
> - 错误追踪覆盖率 100%
> - 关键指标告警及时率 100%
