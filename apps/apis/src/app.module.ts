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
import { ApplicationTypeModule } from './application-type/application-type.module';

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
        ApplicationTypeModule,
        RolesModule,
        AuthModule
    ]
})
export class AppModule {}
