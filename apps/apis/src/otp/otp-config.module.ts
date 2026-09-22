import { Module } from '@nestjs/common';
import { OTPConfigService } from './otp-config.service';
import { DatabaseModule } from '../database/database.module';
import { OTPConfigController } from './otp-config.controller';

@Module({
    imports: [DatabaseModule],
    controllers: [OTPConfigController],
    providers: [OTPConfigService],
    exports: [OTPConfigService],
})
export class OTPConfigModule {}
