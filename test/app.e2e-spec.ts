import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';
import { setupApp } from './../src/app.setup';
import { PrismaService } from './../src/prisma/prisma.service';

process.env.NODE_ENV = 'test';
process.env.DATABASE_URL ??=
  'postgresql://postgres:postgres@localhost:5432/saas_api';
process.env.JWT_ACCESS_SECRET ??= 'e2e_access_secret';
process.env.JWT_REFRESH_SECRET ??= 'e2e_refresh_secret';
process.env.APP_ROOT_DOMAIN ??= 'example.com';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $queryRaw: jest.fn(),
        tenant: {
          findFirst: jest.fn().mockResolvedValue(null),
          findUnique: jest.fn().mockResolvedValue(null),
        },
      })
      .compile();

    app = moduleFixture.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/api/v1/say-hello (GET)', () => {
    return request(app.getHttpServer())
      .get('/api/v1/say-hello')
      .expect(200)
      .expect('Hello World!');
  });
});
