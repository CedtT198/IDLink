import { forwardRef, Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CredentialsModule } from '../credentials/credentials.module';
import { HydraModule } from '../hydra/hydra.module';
import { RolesModule } from '../roles/roles.module';
import { DevelopersService } from './developers/developers.service';
import { UsersApplicationService } from '../users-application/users-application.service';
import { LogsModule } from '../logs/logs.module';
import { UsersConnectionController } from '../connections/end-users/users-connection.controller';
import { DevelopersTenantModule } from '../tenant-developers/developers-tenant.module';
import { PasswordResetModule } from '../password-reset/password-reset.module';
import { ConnectionModule } from '../connections/connection.module';
import { ApplicationModule } from '../applications/applications.module';
import { TenantsModule } from '../tenants/tenants.module';
import { MailModule } from '../mail-verification/mail.module';

@Module({
    imports: [
        DatabaseModule,
        forwardRef(() => CredentialsModule),
        HydraModule,
        RolesModule,
        LogsModule,
        forwardRef(() => MailModule),
        DevelopersTenantModule,
        forwardRef(() => PasswordResetModule),
        forwardRef(() => ConnectionModule),
        ApplicationModule,
        forwardRef(() => TenantsModule)
    ],
    controllers: [UsersController, UsersConnectionController],
    providers: [UsersService, DevelopersService, UsersApplicationService],
    exports: [UsersService, DevelopersService, UsersApplicationService],
})
export class UsersModule {}
