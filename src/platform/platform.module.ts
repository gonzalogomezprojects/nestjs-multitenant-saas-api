import { Module } from '@nestjs/common';
import { PlatformController } from './platform.controller';
import { PlatformService } from './platform.service';
import { PlatformAuthController } from './platform-auth.controller';
import { AuthModule } from '../auth/auth.module';
import { RootHostGuard } from '../auth/guards/root-host.guard';

@Module({
  imports: [AuthModule],
  controllers: [PlatformController, PlatformAuthController],
  providers: [PlatformService, RootHostGuard],
})
export class PlatformModule {}
