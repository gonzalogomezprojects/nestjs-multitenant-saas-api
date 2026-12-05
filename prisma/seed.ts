/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import 'dotenv/config';
import * as argon2 from 'argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Role } from '@prisma/client';

function getDbUrl() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is missing in env');
  return url;
}

function makePrisma() {
  const adapter = new PrismaPg({ connectionString: getDbUrl() });
  return new PrismaClient({ adapter });
}

async function main() {
  const prisma = makePrisma();

  try {
    const tenantSlug = process.env.SEED_TENANT_SLUG ?? 'acme';
    const tenantName = process.env.SEED_TENANT_NAME ?? 'Acme Inc';
    const tenantDomain = process.env.SEED_TENANT_DOMAIN || null;
    const tenantAdminEmail =
      process.env.SEED_TENANT_ADMIN_EMAIL ?? 'admin@acme.com';
    const tenantAdminPassword =
      process.env.SEED_TENANT_ADMIN_PASSWORD ?? 'admin123';
    const rootEmail = process.env.SEED_ROOT_EMAIL ?? 'root@platform.com';
    const rootPassword = process.env.SEED_ROOT_PASSWORD ?? 'Root123!';

    const tenant = await prisma.tenant.upsert({
      where: { slug: tenantSlug },
      update: {
        name: tenantName,
        domain: tenantDomain,
      },
      create: {
        slug: tenantSlug,
        name: tenantName,
        domain: tenantDomain,
      },
    });

    await prisma.user.upsert({
      where: {
        tenantId_email: {
          tenantId: tenant.id,
          email: tenantAdminEmail,
        },
      },
      update: {
        passwordHash: await argon2.hash(tenantAdminPassword),
        role: Role.ADMIN,
        isActive: true,
      },
      create: {
        tenantId: tenant.id,
        email: tenantAdminEmail,
        passwordHash: await argon2.hash(tenantAdminPassword),
        role: Role.ADMIN,
        isActive: true,
      },
    });

    const existingRoot = await prisma.user.findFirst({
      where: {
        tenantId: null,
        email: rootEmail,
        role: Role.SUPER_ADMIN,
      },
      select: { id: true },
    });

    if (existingRoot) {
      await prisma.user.update({
        where: { id: existingRoot.id },
        data: {
          passwordHash: await argon2.hash(rootPassword),
          role: Role.SUPER_ADMIN,
          tenantId: null,
          isActive: true,
        },
      });
    } else {
      await prisma.user.create({
        data: {
          email: rootEmail,
          passwordHash: await argon2.hash(rootPassword),
          role: Role.SUPER_ADMIN,
          tenantId: null,
          isActive: true,
        },
      });
    }

    await prisma.client.upsert({
      where: {
        id: `${tenantSlug}-starter-client`,
      },
      update: {
        name: 'Starter Client',
        email: 'client@starter.dev',
        phone: '+54 3764 000000',
      },
      create: {
        id: `${tenantSlug}-starter-client`,
        tenantId: tenant.id,
        name: 'Starter Client',
        email: 'client@starter.dev',
        phone: '+54 3764 000000',
      },
    });

    console.log('✅ Starter seed listo');
    console.log(
      `🏢 Tenant login: http://${tenantSlug}.localhost:3000/api/v1/auth/login`,
    );
    console.log(`   ${tenantAdminEmail} / ${tenantAdminPassword}`);
    console.log(
      '👑 Platform login: http://localhost:3000/api/v1/platform/auth/login',
    );
    console.log(`   ${rootEmail} / ${rootPassword}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error('❌ Seed failed:', error);
  process.exit(1);
});
