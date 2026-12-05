// src/swagger/swagger.setup.ts
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication) {
  const configService = app.get(ConfigService);
  const swaggerEnabled =
    configService.get<string | boolean>('SWAGGER_ENABLED') ?? true;

  if (swaggerEnabled === false || swaggerEnabled === 'false') {
    return;
  }

  const API_PREFIX = 'api/v1'; // mantenelo igual que en main.ts
  const swaggerPath = configService.get<string>('SWAGGER_PATH') ?? 'docs';

  const config = new DocumentBuilder()
    .setTitle('SaaS API Starter')
    .setDescription(
      [
        'Starter backend SaaS multi-tenant (NestJS + Prisma + Postgres).',
        '',
        'Auth:',
        '- Access token: Bearer JWT (header Authorization)',
        "- Refresh token: Cookie HttpOnly (cookie name: 'rt')",
        '',
        'Tenancy:',
        '- Tenant auth resuelve el tenant desde el host/subdominio (ej: acme.localhost).',
        '- Platform auth usa el host raíz y bypass de tenancy.',
      ].join('\n'),
    )
    .setVersion('1.0.0')

    // ✅ Esto hace que Swagger “pruebe” contra /api/v1/...
    .addServer(`/${API_PREFIX}`)

    // ✅ Access token (Bearer)
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT', in: 'header' },
      'access-token',
    )

    // ✅ Refresh token por cookie
    .addCookieAuth('rt', { type: 'apiKey', in: 'cookie' }, 'refresh-cookie')
    .build();

  const document = SwaggerModule.createDocument(app, config, {
    // si Swagger te ignora el prefix, dejalo explícito
    ignoreGlobalPrefix: false,
  });

  SwaggerModule.setup(swaggerPath, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
