import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CredentialsModule } from '../credentials/credentials.module';
import { HydraModule } from '../hydra/hydra.module';
import { RolesModule } from '../roles/roles.module';
import { UsersConnectionController } from '../users-connection/users-connection.controller';
import { UsersConnectionService } from '../users-connection/users-connection.service';

@Module({
    imports: [DatabaseModule, CredentialsModule, HydraModule, RolesModule],
    controllers: [UsersController, UsersConnectionController],
    providers: [UsersService, UsersConnectionService],
    exports: [UsersService, UsersConnectionService],
})
export class UsersModule {}
