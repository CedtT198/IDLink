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

@Module({
    imports: [DatabaseModule, LogsModule, HydraModule, forwardRef(() => UsersModule), RolesModule],
    controllers: [UsersConnectionController, DevelopersConnectionController],
    providers: [DevelopersConnectionService, UsersConnectionService],
    exports: [DevelopersConnectionService, UsersConnectionService],
})
export class ConnectionModule {}
