import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MailService } from '../mail-verification/mail.service';
import { EmailVerificationService } from '../mail-verification/email-verification.service';
import { LogsModule } from '../logs/logs.module';
import { UsersModule } from '../users/users.module';

@Module({
    imports: [ConfigModule, LogsModule, forwardRef(() => UsersModule)],
    providers: [MailService, EmailVerificationService],
    exports: [MailService, EmailVerificationService],
})
export class MailModule {}
