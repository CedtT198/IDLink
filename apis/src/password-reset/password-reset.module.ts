import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PasswordResetService } from './password-reset.service';
import { LogsModule } from '../logs/logs.module';
import { UsersModule } from '../users/users.module';
import { CredentialsModule } from '../credentials/credentials.module';
import { MailModule } from '../mail-verification/mail.module';
import { RedisModule } from '../auth/redis/redis.module';

@Module({
    imports: [ConfigModule, MailModule, LogsModule, forwardRef(() => UsersModule), CredentialsModule, RedisModule],
    providers: [PasswordResetService],
    exports: [PasswordResetService],
})
export class PasswordResetModule {}
