import { INestApplication, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { Logger } from 'nestjs-pino';
import { setupSwagger } from './swagger/swagger.setup';

export function setupApp(app: INestApplication) {
  const config = app.get(ConfigService);
  const httpAdapter = app.getHttpAdapter().getInstance() as {
    set: (name: string, value: unknown) => void;
  };

  httpAdapter.set('trust proxy', config.get<number>('TRUST_PROXY') ?? 0);

  app.use(cookieParser());
  app.useLogger(app.get(Logger));
  app.flushLogs();

  app.setGlobalPrefix('api/v1');

  app.use(
    helmet({
      contentSecurityPolicy: false,
    }),
  );

  const origins = (process.env.CORS_ORIGINS ?? '')
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins.length ? origins : true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  setupSwagger(app);

  return app;
}
