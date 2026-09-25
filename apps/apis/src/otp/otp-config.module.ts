import { Module } from '@nestjs/common';
import { OTPConfigService } from './otp-config.service';
import { DatabaseModule } from '../database/database.module';
import { OTPConfigController } from './otp-config.controller';
import { ApplicationModule } from '../applications/applications.module';

@Module({
    imports: [DatabaseModule, ApplicationModule],
    controllers: [OTPConfigController],
    providers: [OTPConfigService],
    exports: [OTPConfigService],
})
export class OTPConfigModule {}
