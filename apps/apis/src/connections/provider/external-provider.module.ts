import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database/database.module';
import { ExternalProviderController } from './external-provider.controller';
import { ExternalProviderService } from './external-provider.service';
import { ApplicationConnectionsController } from '../../applications/connections/application-connections.controller';
import { ApplicationConnectionsService } from '../../applications/connections/application-connections.service';
import { HydraModule } from '../../hydra/hydra.module';
import { LogsModule } from '../../logs/logs.module';

@Module({
    imports: [DatabaseModule, LogsModule, HydraModule],
    controllers: [ExternalProviderController, ApplicationConnectionsController],
    providers: [ExternalProviderService, ApplicationConnectionsService],
    exports: [ExternalProviderService, ApplicationConnectionsService],
})
export class ExternalProviderModule {}
