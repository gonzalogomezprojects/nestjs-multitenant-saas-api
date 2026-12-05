import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request } from 'express';

@Injectable()
export class RootHostGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const hostname = request.hostname.toLowerCase().replace(/\.$/, '');
    const rootDomain = (this.config.get<string>('APP_ROOT_DOMAIN') ?? '')
      .toLowerCase()
      .replace(/^\.+|\.+$/g, '');
    const isDevelopment =
      (this.config.get<string>('NODE_ENV') ?? 'development') !== 'production';

    if (
      hostname === rootDomain ||
      (isDevelopment && hostname === 'localhost')
    ) {
      return true;
    }

    throw new ForbiddenException('Platform endpoints require the root host');
  }
}
