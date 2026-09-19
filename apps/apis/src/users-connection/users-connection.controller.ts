import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { UsersConnectionService } from './users-connection.service';
import { CurrentUser } from './decorator/current-user.decorator';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';

@UseGuards(HydraIntrospectionGuard)
@ApiTags('Users connections')
@Controller('me/identities')
export class UsersConnectionController {
    constructor(private readonly usersConnectionService: UsersConnectionService) {}

    @Get()
    @ApiOperation({ summary: 'Get connections with all provider of an user by his ID' })
    async getMyIdentities(@CurrentUser() user: { idUser: string }) {
        const identities = await this.usersConnectionService.findAllByIdUser(user.idUser);
        return identities.map(({ provider, creationDate, lastUsedAt }) => ({
            provider,
            creationDate,
            lastUsedAt,
        }));
    }

    @Delete(':provider')
    @ApiOperation({ summary: 'Create user connection with another provider' })
    async unlinkIdentity(
        @CurrentUser() user: { idUser: string },
        @Param('provider') provider: string,
        @CurrentActor() actor: AuthenticatedActor
    ) {
        await this.usersConnectionService.unlink(user.idUser, provider, actor);
        return { success: true };
    }
}