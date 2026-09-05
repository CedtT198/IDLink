import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HydraAdminService } from './hydra-admin.service';

@Module({
    imports: [ConfigModule],
    providers: [HydraAdminService],
    exports: [HydraAdminService],
})
export class HydraModule {}
