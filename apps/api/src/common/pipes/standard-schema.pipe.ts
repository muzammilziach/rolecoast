import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ValidationException } from '../exceptions/validation.exception.js';

export const standardSchemaPipe = new StandardSchemaValidationPipe({
  exceptionFactory: (issues) =>
    new ValidationException(
      issues.map((issue) => ({
        field:
          (issue.path ?? [])
            .map((segment) =>
              String(typeof segment === 'object' ? segment.key : segment),
            )
            .join('.') || '(root)',
        message: issue.message,
      })),
    ),
});
