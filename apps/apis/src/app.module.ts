import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CredentialsModule } from './credential/credentials.module';
import { UsersModule } from './user/users.module';
import { DatabaseModule } from './database/database.module';
import { AppController } from './app.controller';
import { UsersController } from './user/users.controller';
import { AuthController } from './auth/auth.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    DatabaseModule,
    UsersModule,
    CredentialsModule
  ],
  controllers: [
    AppController,
    UsersController,
    AuthController
  ]
})
export class AppModule {}
