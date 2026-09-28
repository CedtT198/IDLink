import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PasswordResetService } from './password-reset.service';
import { LogsModule } from '../logs/logs.module';
import { UsersModule } from '../users/users.module';
import { CredentialsModule } from '../credentials/credentials.module';
import { MailModule } from '../mail-verification/mail.module';

@Module({
    imports: [ConfigModule, MailModule, LogsModule, forwardRef(() => UsersModule), CredentialsModule],
    providers: [PasswordResetService],
    exports: [PasswordResetService],
})
export class PasswordResetModule {}
