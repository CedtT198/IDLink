import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CredentialsModule } from './credentials/credentials.module';
import { UsersModule } from './users/users.module';
import { DatabaseModule } from './database/database.module';
import { ApplicationModule } from './applications/applications.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    UsersModule,
    CredentialsModule,
    ApplicationModule,
    AuthModule
  ]
})
export class AppModule {}
