import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { LoggerService } from '../services/logger.service';
import { LogTypes } from '../types/logger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RequestLog } from '../../entities/request-log.entity';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    private loggerService: LoggerService,
    @InjectRepository(RequestLog)
    private readonly requestLogRepository: Repository<RequestLog>,
  ) {}

  intercept(context: ExecutionContext, call$: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const ctx = this.loggerService.logRequest(LogTypes.API_REQUESTS, req);

    return call$.handle().pipe(
      tap({
        next: async (body) => {
          // Safely handle response body to avoid circular references
          const safeResponseBody =
            typeof body === 'object' && body !== null
              ? this.sanitizeResponse(body)
              : body;

          // Log only if the response is not too large
          const dataForLog =
            JSON.stringify(safeResponseBody)?.length > 10000
              ? 'response is too large'
              : safeResponseBody;
          this.loggerService.logResponse(ctx, dataForLog, res);

          // Persist to DB
          const logEntity = this.requestLogRepository.create({
            method: req.method,
            url: req.originalUrl || req.url,
            statusCode: res.statusCode,
            requestHeaders: req.headers ?? null,
            requestBody: req.body ?? null,
            responseBody: dataForLog ?? null,
            user: req.user
              ? String(req.user?.id || req.user?.username || req.user)
              : null,
            msgId: ctx?.msgId || null,
          });
          try {
            await this.requestLogRepository.save(logEntity);
          } catch {
            // ignore db log failures
          }
        },
        error: async (error) => {
          this.loggerService.logHttpError(ctx, error);
          // Persist to DB on error as well
          const logEntity = this.requestLogRepository.create({
            method: req.method,
            url: req.originalUrl || req.url,
            statusCode: error?.status || res.statusCode || 500,
            requestHeaders: req.headers ?? null,
            requestBody: req.body ?? null,
            responseBody: { error: String(error?.message || error) },
            user: req.user
              ? String(req.user?.id || req.user?.username || req.user)
              : null,
            msgId: ctx?.msgId || null,
          });
          try {
            await this.requestLogRepository.save(logEntity);
          } catch {
            // ignore db log failures
          }
        },
      }),
    );
  }

  /**
   * Sanitizes the response object to remove circular references.
   * @param obj - The response object to sanitize.
   * @returns A sanitized version of the response object.
   */
  private sanitizeResponse(obj: any): any {
    const seen = new WeakSet();
    return JSON.parse(
      JSON.stringify(obj, (key, value) => {
        if (typeof value === 'object' && value !== null) {
          if (seen.has(value)) {
            return '[Circular Reference]';
          }
          seen.add(value);
        }
        return value;
      }),
    );
  }
}
