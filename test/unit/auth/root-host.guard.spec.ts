import { ExecutionContext } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { RootHostGuard } from '../../../src/auth/guards/root-host.guard';

function contextFor(hostname: string): ExecutionContext {
  return {
    switchToHttp: () => ({ getRequest: () => ({ hostname }) }),
  } as ExecutionContext;
}

function guardFor(values: Record<string, string>) {
  const config = {
    get: jest.fn((key: string) => values[key]),
  } as unknown as ConfigService;

  return new RootHostGuard(config);
}

describe('RootHostGuard', () => {
  it('accepts the configured root domain', () => {
    const guard = guardFor({
      APP_ROOT_DOMAIN: 'example.com',
      NODE_ENV: 'production',
    });

    expect(guard.canActivate(contextFor('example.com'))).toBe(true);
  });

  it('rejects tenant subdomains on platform routes', () => {
    const guard = guardFor({
      APP_ROOT_DOMAIN: 'example.com',
      NODE_ENV: 'production',
    });

    expect(() => guard.canActivate(contextFor('acme.example.com'))).toThrow(
      'Platform endpoints require the root host',
    );
  });

  it('accepts localhost only outside production', () => {
    const developmentGuard = guardFor({
      APP_ROOT_DOMAIN: 'example.com',
      NODE_ENV: 'development',
    });
    const productionGuard = guardFor({
      APP_ROOT_DOMAIN: 'example.com',
      NODE_ENV: 'production',
    });

    expect(developmentGuard.canActivate(contextFor('localhost'))).toBe(true);
    expect(() =>
      productionGuard.canActivate(contextFor('localhost')),
    ).toThrow();
  });
});
