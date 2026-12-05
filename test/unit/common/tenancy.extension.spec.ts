import { ForbiddenException } from '@nestjs/common';
import { ClsServiceManager } from 'nestjs-cls';
import {
  SKIP_TENANCY,
  TENANCY_ID,
} from '../../../src/common/tenancy/tenancy.constants';
import { applyTenancy } from '../../../src/prisma/extensions/tenancy.extension';

jest.mock('nestjs-cls', () => ({
  ClsServiceManager: { getClsService: jest.fn() },
}));

type Operation = (params: {
  model: string;
  operation: string;
  args: Record<string, unknown>;
  query: (args: Record<string, unknown>) => Promise<unknown>;
}) => Promise<unknown>;

const operation: Operation = applyTenancy;

describe('tenancyExtension', () => {
  const query = jest.fn(() => Promise.resolve([] as unknown[]));
  const cls = { get: jest.fn() };

  beforeEach(() => {
    jest.clearAllMocks();
    (ClsServiceManager.getClsService as jest.Mock).mockReturnValue(cls);
  });

  it('scopes the same Client read independently for two tenants', async () => {
    for (const tenantId of ['tenant-a', 'tenant-b']) {
      cls.get.mockImplementation((key: string) =>
        key === TENANCY_ID ? tenantId : false,
      );
      await operation({
        model: 'Client',
        operation: 'findMany',
        args: { where: { name: 'same-name' } },
        query,
      });
    }

    expect(query.mock.calls).toEqual([
      [{ where: { name: 'same-name', tenantId: 'tenant-a' } }],
      [{ where: { name: 'same-name', tenantId: 'tenant-b' } }],
    ]);
  });

  it('fails closed when a tenant-scoped query has no context', async () => {
    cls.get.mockReturnValue(undefined);
    const args = { where: { name: 'unscoped' } };

    await expect(
      operation({ model: 'Client', operation: 'findMany', args, query }),
    ).rejects.toBeInstanceOf(ForbiddenException);
    expect(query).not.toHaveBeenCalled();
  });

  it('allows the explicit platform bypass', async () => {
    cls.get.mockImplementation((key: string) =>
      key === SKIP_TENANCY ? true : undefined,
    );
    const args = { where: { email: 'root@platform.com' } };

    await operation({ model: 'User', operation: 'findMany', args, query });

    expect(query).toHaveBeenCalledWith(args);
  });
});
