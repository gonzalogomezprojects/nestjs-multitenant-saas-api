import { UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { JwtStrategy } from '../../../src/auth/strategies/jwt.strategy';
import { asMock } from '../../helpers/types';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let findUnique: jest.Mock;

  beforeEach(() => {
    findUnique = jest.fn();
    const config = {
      get: jest.fn(() => 'access_secret_test'),
    } as unknown as ConfigService;
    const prisma = { user: { findUnique } };

    strategy = new JwtStrategy(config, asMock(prisma));
  });

  it('returns current user identity from an active database record', async () => {
    findUnique.mockResolvedValue({
      id: 'user-1',
      tenantId: 'tenant-1',
      role: 'ADMIN',
      isActive: true,
    });

    await expect(
      strategy.validate({
        sub: 'user-1',
        tenantId: 'tenant-1',
        role: 'ADMIN',
      }),
    ).resolves.toEqual({
      sub: 'user-1',
      tenantId: 'tenant-1',
      role: 'ADMIN',
    });
  });

  it.each([
    [
      'inactive',
      { id: 'user-1', tenantId: 'tenant-1', role: 'ADMIN', isActive: false },
    ],
    ['deleted', null],
  ])('rejects %s users', async (_label, user) => {
    findUnique.mockResolvedValue(user);

    await expect(
      strategy.validate({ sub: 'user-1', tenantId: 'tenant-1', role: 'ADMIN' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
