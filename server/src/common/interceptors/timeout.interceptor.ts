import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  RequestTimeoutException,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';

/**
 * 超时拦截器
 * 为所有请求设置超时时间
 */
@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  constructor(private readonly timeoutMs: number = 30000) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      timeout(this.timeoutMs),
      catchError((err) => {
        if (err instanceof TimeoutError) {
          return throwError(
            () =>
              new RequestTimeoutException(
                `请求超时，请稍后重试（${this.timeoutMs / 1000}秒）`
              )
          );
        }
        return throwError(() => err);
      })
    );
  }
}

/**
 * 快速超时拦截器（10秒）
 * 用于简单的查询接口
 */
@Injectable()
export class QuickTimeoutInterceptor extends TimeoutInterceptor {
  constructor() {
    super(10000);
  }
}

/**
 * 长任务超时拦截器（60秒）
 * 用于复杂的计算或导出任务
 */
@Injectable()
export class LongTaskTimeoutInterceptor extends TimeoutInterceptor {
  constructor() {
    super(60000);
  }
}
