import { forwardRef, Module } from '@nestjs/common';
import { UsersConnectionController } from './end-users/users-connection.controller';
import { DevelopersConnectionController } from './developers/developers-connection.controller';
import { HydraModule } from '../hydra/hydra.module';
import { LogsModule } from '../logs/logs.module';
import { DatabaseModule } from '../database/database.module';
import { UsersConnectionService } from './end-users/users-connection.service';
import { DevelopersConnectionService } from './developers/developers-connection.service';
import { UsersModule } from '../users/users.module';
import { RolesModule } from '../roles/roles.module';
import { ExternalProviderController } from './provider/external-provider.controller';
import { ExternalProviderService } from './provider/external-provider.service';

@Module({
    imports: [DatabaseModule, LogsModule, HydraModule, forwardRef(() => UsersModule), RolesModule],
    controllers: [UsersConnectionController, DevelopersConnectionController, ExternalProviderController],
    providers: [DevelopersConnectionService, UsersConnectionService, ExternalProviderService],
    exports: [DevelopersConnectionService, UsersConnectionService, ExternalProviderService],
})
export class ConnectionModule {}
