import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HydraIntrospectionGuard } from '../../auth/guards/hydra-introspection.guard';
import { type AuthenticatedActor, CurrentActor } from '../../auth/decorator/current-actor.decorator';
import { UsersConnectionService } from '../end-users/users-connection.service';

@UseGuards(HydraIntrospectionGuard)
@ApiTags('Users connections')
@Controller('me/identities')
export class DevelopersConnectionController {
    constructor(private readonly usersConnectionService: UsersConnectionService) {}

    @Get()
    @ApiOperation({ summary: 'Get connections with all provider of an user by his ID' })
    async getMyIdentities(@CurrentActor() user: AuthenticatedActor) {
        const identities = await this.usersConnectionService.findAllByIdUser(user.id);
        return identities.map(({ provider, creationDate, lastUsedAt }) => ({
            provider,
            creationDate,
            lastUsedAt,
        }));
    }

    @Delete(':provider')
    @ApiOperation({ summary: 'Create user connection with another provider' })
    async unlinkIdentity(
        @CurrentActor() user: AuthenticatedActor,
        @Param('provider') provider: string,
        @CurrentActor() actor: AuthenticatedActor
    ) {
        await this.usersConnectionService.unlink(user.id, provider, actor);
        return { success: true };
    }
}