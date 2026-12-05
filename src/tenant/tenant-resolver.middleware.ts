import {
  BadRequestException,
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
import { PrismaService } from '../prisma/prisma.service';
import { ConfigService } from '@nestjs/config';
import { ClsService } from 'nestjs-cls';
import { SKIP_TENANCY, TENANCY_ID } from '../common/tenancy/tenancy.constants';

@Injectable()
export class TenantResolverMiddleware implements NestMiddleware {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
    private readonly cls: ClsService,
  ) {}

  private hostname(req: Request): string {
    return req.hostname.toLowerCase().replace(/\.$/, '');
  }

  private isPlatformRequest(req: Request): boolean {
    const path = String(req.originalUrl ?? req.path ?? req.url ?? '').split(
      '?',
    )[0];
    return path === '/api/v1/platform' || path.startsWith('/api/v1/platform/');
  }

  private tenantSlugFromHost(hostname: string): string | null {
    // local: acme.localhost
    if (hostname.endsWith('.localhost'))
      return hostname.replace('.localhost', '');

    const root = this.config.get<string>('APP_ROOT_DOMAIN') ?? '';
    if (root && hostname.endsWith(`.${root}`)) {
      // acme.tuapp.com -> "acme"
      return hostname.slice(0, -(root.length + 1)).split('.')[0] ?? null;
    }

    return null;
  }

  async use(req: Request, _res: Response, next: NextFunction) {
    if (!this.cls.isActive()) {
      await this.cls.run(() => this.use(req, _res, next));
      return;
    }

    if (this.isPlatformRequest(req)) {
      // Platform operations are the only explicit global-data bypass.
      this.cls.set(SKIP_TENANCY, true);
      return next();
    }

    const host = this.hostname(req);
    if (!host) return next();

    // 1) dominio custom (si lo usás)
    const byDomain = await this.prisma.tenant.findFirst({
      where: { domain: host },
      select: { id: true, slug: true, domain: true },
    });

    if (byDomain) {
      req.tenant = byDomain;
      this.cls.set(TENANCY_ID, byDomain.id);
      return next();
    }

    // 2) subdominio (slug)
    const slug = this.tenantSlugFromHost(host);
    if (!slug) return next(); // rutas públicas / docs

    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
      select: { id: true, slug: true, domain: true },
    });

    if (!tenant)
      throw new BadRequestException(`Unknown tenant for host: ${host}`);

    req.tenant = tenant;
    this.cls.set(TENANCY_ID, tenant.id);
    return next();
  }
}
