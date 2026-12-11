import { BadRequestException } from '@nestjs/common';
import type { FieldError } from '@rolecoast/contracts';

export class ValidationException extends BadRequestException {
  constructor(readonly errors: FieldError[]) {
    super({
      statusCode: 400,
      code: 'VALIDATION_FAILED',
      message: errors[0]?.message ?? 'Validation failed',
      errors,
    });
  }
}
