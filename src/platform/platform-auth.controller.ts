import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { AuthService } from '../auth/auth.service';
import { LoginDto } from '../auth/dto/login.dto';
import { RefreshDto } from '../auth/dto/refresh.dto';
import { RootHostGuard } from '../auth/guards/root-host.guard';
import { ConfigService } from '@nestjs/config';

@UseGuards(RootHostGuard)
@Controller('platform/auth')
export class PlatformAuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}

  private cookieName() {
    return this.config.get<string>('AUTH_REFRESH_COOKIE_NAME') ?? 'rt';
  }

  private cookiePath() {
    return '/api/v1/platform/auth';
  }

  private setRefreshCookie(res: Response, token: string) {
    const secureValue =
      this.config.get<string | boolean>('AUTH_COOKIE_SECURE') ?? false;
    const secure = secureValue === true || secureValue === 'true';
    const sameSite = (this.config.get<string>('AUTH_COOKIE_SAMESITE') ??
      'lax') as 'lax' | 'strict' | 'none';

    res.cookie(this.cookieName(), token, {
      httpOnly: true,
      secure,
      sameSite,
      path: this.cookiePath(),
    });
  }

  private clearRefreshCookie(res: Response) {
    res.clearCookie(this.cookieName(), { path: this.cookiePath() });
  }

  @Post('login')
  @UseGuards(ThrottlerGuard)
  @Throttle({ auth: { limit: 5, ttl: 60_000 } })
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true })
    res: Response,
  ) {
    const { accessToken, refreshToken } = await this.auth.loginPlatform(dto);

    this.setRefreshCookie(res, refreshToken);

    return { accessToken };
  }

  @Post('refresh')
  async refresh(
    @Body() dto: RefreshDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const cookieToken = req.cookies?.[this.cookieName()] as string | undefined;
    const refreshToken = dto.refreshToken ?? cookieToken;

    if (!refreshToken) {
      throw new BadRequestException('Missing refresh token (cookie or body)');
    }

    const out = await this.auth.refresh({ refreshToken });
    this.setRefreshCookie(res, out.refreshToken);

    return { accessToken: out.accessToken };
  }

  @Post('logout')
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = req.cookies?.[this.cookieName()] as string | undefined;

    if (refreshToken) {
      await this.auth.logout({ refreshToken });
    }

    this.clearRefreshCookie(res);

    return { ok: true };
  }
}
