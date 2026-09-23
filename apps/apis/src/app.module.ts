import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CredentialsModule } from './credentials/credentials.module';
import { UsersModule } from './users/users.module';
import { DatabaseModule } from './database/database.module';
import { ApplicationModule } from './applications/applications.module';
import { TenantsModule } from './tenants/tenants.module';
import { AuthModule } from './auth/auth.module';
import { HydraModule } from './hydra/hydra.module';
import { RolesModule } from './roles/roles.module';
import { FeedbacksModule } from './feedbacks/feedbacks.module';
import { LogsModule } from './logs/logs.module';
import { ExternalProviderModule } from './connections/provider/external-provider.module';
import { DesignModule } from './design/design.module';
import { OTPConfigModule } from './otp/otp-config.module';
import { SubscriptionModule } from './subscription/subscription.module';

@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true,
        }),
        DatabaseModule,
        HydraModule,
        UsersModule,
        CredentialsModule,
        TenantsModule,
        ApplicationModule,
        FeedbacksModule,
        OTPConfigModule,
        SubscriptionModule,
        LogsModule,
        RolesModule,
        DesignModule,
        AuthModule,
        ExternalProviderModule,
    ]
})
export class AppModule {}
