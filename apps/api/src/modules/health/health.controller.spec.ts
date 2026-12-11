import { healthResponseSchema } from '@rolecoast/contracts';
import { describe, expect, it } from 'vitest';
import { HealthController } from './health.controller.js';

describe('HealthController', () => {
  it('reports ok with an ISO timestamp', () => {
    const result = new HealthController().check();

    expect(healthResponseSchema.parse(result).status).toBe('ok');
  });
});
