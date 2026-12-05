import 'reflect-metadata';
import { ThrottlerGuard } from '@nestjs/throttler';
import { AuthController } from '../../../src/auth/auth.controller';
import { PlatformAuthController } from '../../../src/platform/platform-auth.controller';

const THROTTLER_LIMIT = 'THROTTLER:LIMIT';
const THROTTLER_TTL = 'THROTTLER:TTL';

function methodMetadata(controller: object, method: string, key: string) {
  const fn = (controller as Record<string, unknown>)[method];
  return Reflect.getMetadata(`${key}auth`, fn as object) as unknown;
}

function getMethod(controller: object, name: string) {
  return (controller as Record<string, unknown>)[name] as object;
}

describe('auth rate limiting metadata', () => {
  it.each([
    [AuthController.prototype, 'login'],
    [PlatformAuthController.prototype, 'login'],
  ])('configures five login attempts per minute', (controller, method) => {
    expect(methodMetadata(controller, method, THROTTLER_LIMIT)).toBe(5);
    expect(methodMetadata(controller, method, THROTTLER_TTL)).toBe(60_000);
    expect(
      Reflect.getMetadata('__guards__', getMethod(controller, method)),
    ).toEqual(expect.arrayContaining([ThrottlerGuard]));
  });
});
