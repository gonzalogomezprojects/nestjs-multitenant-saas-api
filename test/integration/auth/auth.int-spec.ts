/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../../../src/app.module';
import { setupApp } from '../../../src/app.setup';

process.env.NODE_ENV = 'test';
process.env.JWT_ACCESS_SECRET ??= 'integration_access_secret';
process.env.JWT_REFRESH_SECRET ??= 'integration_refresh_secret';
process.env.APP_ROOT_DOMAIN ??= 'example.com';

describe('Auth (integration/e2e)', () => {
  let app: INestApplication;

  const tenantHost = `${process.env.TEST_TENANT_SLUG ?? 'acme'}.localhost`;
  const rootHost = 'localhost';
  const email = process.env.TEST_EMAIL ?? 'admin@acme.com';
  const password = process.env.TEST_PASSWORD ?? 'admin123';
  const rootEmail = process.env.TEST_ROOT_EMAIL ?? 'root@platform.com';
  const rootPassword = process.env.TEST_ROOT_PASSWORD ?? 'Root123!';

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    setupApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('tenant login -> devuelve accessToken y refresh cookie', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Host', tenantHost)
      .send({ email, password })
      .expect(201);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.headers['set-cookie']?.[0]).toContain('rt=');
  });

  it('tenant refresh -> rota refresh cookie y el viejo deja de servir', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Host', tenantHost)
      .send({ email, password })
      .expect(201);

    const oldCookie = login.headers['set-cookie']?.[0];
    expect(oldCookie).toContain('rt=');

    const refreshed = await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Host', tenantHost)
      .set('Cookie', oldCookie)
      .send({})
      .expect(201);

    expect(refreshed.body).toHaveProperty('accessToken');
    const newCookie = refreshed.headers['set-cookie']?.[0];
    expect(newCookie).toContain('rt=');

    expect(newCookie).not.toBe(oldCookie);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Host', tenantHost)
      .set('Cookie', oldCookie)
      .send({})
      .expect(403);
  });

  it('tenant logout -> revoca refresh y limpia la sesión', async () => {
    const login = await request(app.getHttpServer())
      .post('/api/v1/auth/login')
      .set('Host', tenantHost)
      .send({ email, password })
      .expect(201);

    const cookie = login.headers['set-cookie']?.[0];
    expect(cookie).toContain('rt=');

    await request(app.getHttpServer())
      .post('/api/v1/auth/logout')
      .set('Host', tenantHost)
      .set('Cookie', cookie)
      .expect(201);

    await request(app.getHttpServer())
      .post('/api/v1/auth/refresh')
      .set('Host', tenantHost)
      .set('Cookie', cookie)
      .send({})
      .expect(403);
  });

  it('platform login -> devuelve accessToken y refresh cookie', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/v1/platform/auth/login')
      .set('Host', rootHost)
      .send({ email: rootEmail, password: rootPassword })
      .expect(201);

    expect(res.body).toHaveProperty('accessToken');
    expect(res.headers['set-cookie']?.[0]).toContain('rt=');
  });
});
