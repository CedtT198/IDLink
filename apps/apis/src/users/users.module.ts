import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CredentialsModule } from '../credentials/credentials.module';
import { HydraModule } from '../hydra/hydra.module';
import { RolesModule } from '../roles/roles.module';
import { DevelopersService } from './developers/developers.service';
import { UsersApplicationService } from '../users-application/users-application.service';
import { LogsModule } from '../logs/logs.module';
import { LogsService } from '../logs/logs.service';
import { MailModule } from '../mail/mail.module';
import { EmailVerificationService } from './developers/mail-verification/email-verification.service';
import { PasswordResetService } from './developers/password-reset/password-reset.service';
import { UsersConnectionController } from '../connections/end-users/users-connection.controller';
import { UsersConnectionService } from '../connections/end-users/users-connection.service';
import { DevelopersConnectionService } from '../connections/developers/developers-connection.service';

@Module({
    imports: [DatabaseModule, CredentialsModule, HydraModule, RolesModule, LogsModule, MailModule],
    controllers: [UsersController, UsersConnectionController],
    providers: [UsersService, UsersConnectionService, DevelopersConnectionService, DevelopersService, UsersApplicationService, LogsService, EmailVerificationService, PasswordResetService],
    exports: [UsersService, UsersConnectionService, DevelopersConnectionService, DevelopersService, UsersApplicationService],
})
export class UsersModule {}
