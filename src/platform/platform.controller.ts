import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RootHostGuard } from '../auth/guards/root-host.guard';
import { PlatformService } from './platform.service';

@UseGuards(RootHostGuard, JwtAuthGuard, RolesGuard)
@Roles(Role.SUPER_ADMIN)
@Controller('platform')
export class PlatformController {
  constructor(private readonly platformService: PlatformService) {}

  @Get('overview')
  overview() {
    return this.platformService.getOverview();
  }

  @Get('tenants')
  findAllTenants() {
    return this.platformService.getAllTenants();
  }
}
