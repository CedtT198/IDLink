import { forwardRef, Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { LogsModule } from '../logs/logs.module';
import { DevelopersTenantService } from './developers-tenant.service';

@Module({
    imports: [DatabaseModule, forwardRef(() => LogsModule)],
    providers: [DevelopersTenantService],
    exports: [DevelopersTenantService],
})
export class DevelopersTenantModule {}