import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import { setupSwagger } from './config/swagger.js';

export function configureApp(app: INestApplication): void {
  const config = app.get(ConfigService);
  const isProduction = config.get<string>('NODE_ENV') === 'production';
  const webOrigin =
    config.get<string>('WEB_ORIGIN') ?? 'http://localhost:3000';

  app.setGlobalPrefix('api/v1');
  app.enableCors({ origin: webOrigin });
  app.use(
    helmet({
      // Local development is plain HTTP, so do not force HTTPS there.
      hsts: isProduction,
      contentSecurityPolicy: {
        directives: {
          'upgrade-insecure-requests': isProduction ? [] : null,
        },
      },
    }),
  );
  setupSwagger(app);
  app.enableShutdownHooks();
}
