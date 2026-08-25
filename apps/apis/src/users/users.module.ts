import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database/database.module';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CredentialsModule } from '../credentials/credentials.module';
import { HydraModule } from '../hydra/hydra.module';
import { UserIdentitiesService } from './users-identities.service';
import { UserIdentitiesController } from './users-identities.controller';

@Module({
  imports: [DatabaseModule, CredentialsModule, HydraModule],
  controllers: [UsersController, UserIdentitiesController],
  providers: [UsersService, UserIdentitiesService],
  exports: [UsersService, UserIdentitiesService],
})
export class UsersModule {}
