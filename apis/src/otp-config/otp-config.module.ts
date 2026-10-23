import { Module } from '@nestjs/common';
import { OTPConfigService } from './otp-config.service';
import { DatabaseModule } from '../database/database.module';
import { OTPConfigController } from './otp-config.controller';
import { ApplicationModule } from '../applications/applications.module';
import { HydraModule } from '../hydra/hydra.module';

@Module({
    imports: [DatabaseModule, ApplicationModule, HydraModule],
    controllers: [OTPConfigController],
    providers: [OTPConfigService],
    exports: [OTPConfigService],
})
export class OTPConfigModule {}
