import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CredentialsModule } from '../credentials/credentials.module';
import { HydraModule } from '../hydra/hydra.module';
import { RolesModule } from '../roles/roles.module';
import { UsersConnectionController } from '../connection/users-connection.controller';
import { UsersConnectionService } from '../connection/users-connection.service';
import { DevelopersService } from './developers/developers.service';
import { UsersApplicationService } from '../users-application/users-application.service';

@Module({
    imports: [DatabaseModule, CredentialsModule, HydraModule, RolesModule],
    controllers: [UsersController, UsersConnectionController],
    providers: [UsersService, UsersConnectionService, DevelopersService, UsersApplicationService],
    exports: [UsersService, UsersConnectionService, DevelopersService, UsersApplicationService],
})
export class UsersModule {}
