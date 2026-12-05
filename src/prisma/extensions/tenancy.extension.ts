import { Prisma } from '@prisma/client';
import { ForbiddenException } from '@nestjs/common';
import {
  TENANCY_ID,
  SKIP_TENANCY,
} from '../../common/tenancy/tenancy.constants';
import { ClsServiceManager } from 'nestjs-cls';

/**
 * Modelos que requieren aislamiento multi-tenant obligatorio.
 */
const MODELS_WITH_TENANCY = ['User', 'Client', 'Order', 'OrderItem', 'Ticket'];

type TenancyArgs = {
  where?: Record<string, unknown>;
  data?: Record<string, unknown> | Array<Record<string, unknown>>;
  create?: Record<string, unknown>;
  update?: Record<string, unknown>;
};

type TenancyQuery<TArgs, TResult> = {
  model: string;
  operation: string;
  args: TArgs;
  query: (args: TArgs) => TResult;
};

export async function applyTenancy<TArgs, TResult>({
  model,
  operation,
  args,
  query,
}: TenancyQuery<TArgs, TResult>): Promise<Awaited<TResult>> {
  const cls = ClsServiceManager.getClsService();
  const tenantId = cls.get<string>(TENANCY_ID);
  const skipTenancy = cls.get<boolean>(SKIP_TENANCY);

  if (!MODELS_WITH_TENANCY.includes(model)) {
    return await query(args);
  }

  // Platform operations set this flag explicitly before guards execute.
  if (skipTenancy) return await query(args);

  if (!tenantId) {
    throw new ForbiddenException('Tenant context is required');
  }

  const queryArgs = args as TenancyArgs;

  // Read and bulk mutation operations.
  if (
    [
      'findFirst',
      'findMany',
      'findUnique',
      'update',
      'updateMany',
      'delete',
      'deleteMany',
      'count',
      'aggregate',
      'groupBy',
    ].includes(operation)
  ) {
    queryArgs.where = { ...queryArgs.where, tenantId };
  }

  // Create operations.
  if (operation === 'create') {
    queryArgs.data = { ...queryArgs.data, tenantId };
  }

  if (operation === 'createMany') {
    if (Array.isArray(queryArgs.data)) {
      queryArgs.data = queryArgs.data.map((item) => ({
        ...item,
        tenantId,
      }));
    } else {
      queryArgs.data = { ...queryArgs.data, tenantId };
    }
  }

  // Upsert injects tenantId into create, update, and where.
  if (operation === 'upsert') {
    queryArgs.where = { ...queryArgs.where, tenantId };
    queryArgs.create = { ...queryArgs.create, tenantId };
    queryArgs.update = { ...queryArgs.update, tenantId };
  }

  return await query(queryArgs as TArgs);
}

export const tenancyExtension = Prisma.defineExtension({
  name: 'tenancy',
  query: {
    $allModels: {
      async $allOperations({ model, operation, args, query }) {
        return applyTenancy({ model, operation, args, query });
      },
    },
  },
});
