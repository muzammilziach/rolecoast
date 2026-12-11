import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { ApiError, FieldError } from '@rolecoast/contracts';
import { ValidationException } from '../exceptions/validation.exception.js';

const CODE_BY_STATUS: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  409: 'CONFLICT',
  429: 'RATE_LIMITED',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest<{ method?: string; url?: string }>();

    const status = this.statusOf(exception);
    const code =
      exception instanceof ValidationException
        ? 'VALIDATION_FAILED'
        : (CODE_BY_STATUS[status] ??
          (status >= 500 ? 'INTERNAL_ERROR' : 'BAD_REQUEST'));

    let message = this.messageOf(exception, status);
    let errors: FieldError[] | undefined;

    if (exception instanceof ValidationException) {
      errors = exception.errors;
    }

    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        `${request.method ?? '?'} ${request.url ?? '?'} failed`,
        exception instanceof Error ? exception.stack : String(exception),
      );
      message = 'Internal server error';
    }

    const body: ApiError = { statusCode: status, code, message };
    if (errors) body.errors = errors;

    httpAdapter.reply(response, body, status);
  }

  private statusOf(exception: unknown): number {
    if (exception instanceof HttpException) return exception.getStatus();

    if (isRecord(exception)) {
      const status = exception.status ?? exception.statusCode;
      if (
        typeof status === 'number' &&
        status >= HttpStatus.BAD_REQUEST &&
        status <= 599
      ) {
        return status;
      }
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private messageOf(exception: unknown, status: number): string {
    if (status === HttpStatus.TOO_MANY_REQUESTS) {
      return 'Too many requests. Try again shortly.';
    }
    if (status >= HttpStatus.INTERNAL_SERVER_ERROR) {
      return 'Internal server error';
    }

    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'string') return response;
      if (isRecord(response)) {
        const message = response.message;
        if (typeof message === 'string') return message;
        if (Array.isArray(message)) return message.map(String).join(', ');
      }
      return exception.message;
    }

    if (exception instanceof Error) return exception.message;
    if (isRecord(exception) && typeof exception.message === 'string') {
      return exception.message;
    }
    return 'Bad request';
  }
}
