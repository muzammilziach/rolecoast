import {
  HttpException,
  Logger,
  NotFoundException,
  type ArgumentsHost,
} from '@nestjs/common';
import type { HttpAdapterHost } from '@nestjs/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ValidationException } from '../exceptions/validation.exception.js';
import { AllExceptionsFilter } from './all-exceptions.filter.js';

describe('AllExceptionsFilter', () => {
  const reply = vi.fn();
  let filter: AllExceptionsFilter;
  let host: ArgumentsHost;

  beforeEach(() => {
    reply.mockClear();
    vi.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);

    filter = new AllExceptionsFilter({
      httpAdapter: { reply },
    } as unknown as HttpAdapterHost);

    host = {
      switchToHttp: () => ({
        getResponse: () => ({}),
        getRequest: () => ({ method: 'GET', url: '/test' }),
      }),
    } as unknown as ArgumentsHost;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('formats validation errors from the contract', () => {
    filter.catch(
      new ValidationException([{ field: 'title', message: 'Required' }]),
      host,
    );

    expect(reply).toHaveBeenCalledWith(
      {},
      {
        statusCode: 400,
        code: 'VALIDATION_FAILED',
        message: 'Required',
        errors: [{ field: 'title', message: 'Required' }],
      },
      400,
    );
  });

  it('maps not found errors', () => {
    filter.catch(new NotFoundException('Missing'), host);

    expect(reply).toHaveBeenCalledWith(
      {},
      expect.objectContaining({ statusCode: 404, code: 'NOT_FOUND' }),
      404,
    );
  });

  it('normalizes rate limits', () => {
    filter.catch(
      new HttpException('ThrottlerException: Too Many Requests', 429),
      host,
    );

    expect(reply).toHaveBeenCalledWith(
      {},
      {
        statusCode: 429,
        code: 'RATE_LIMITED',
        message: 'Too many requests. Try again shortly.',
      },
      429,
    );
  });

  it('passes through parser status codes', () => {
    const error = Object.assign(new Error('Unexpected token'), { status: 400 });

    filter.catch(error, host);

    expect(reply).toHaveBeenCalledWith(
      {},
      {
        statusCode: 400,
        code: 'BAD_REQUEST',
        message: 'Unexpected token',
      },
      400,
    );
  });

  it('hides internal error details', () => {
    filter.catch(new Error('database exploded'), host);

    expect(reply).toHaveBeenCalledWith(
      {},
      {
        statusCode: 500,
        code: 'INTERNAL_ERROR',
        message: 'Internal server error',
      },
      500,
    );
  });
});
