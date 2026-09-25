import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersConnectionService } from './users-connection.service';
import { HydraIntrospectionGuard } from '../../auth/guards/hydra-introspection.guard';
import { type AuthenticatedActor, CurrentActor } from '../../auth/decorator/current-actor.decorator';

@ApiTags('Users connections')
@Controller('me/identities')
export class UsersConnectionController {
    constructor(private readonly usersConnectionService: UsersConnectionService) {}

    @Get()
    @UseGuards(HydraIntrospectionGuard)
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
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Create user connection with another provider' })
    async unlinkIdentity(
        @CurrentActor() actor: AuthenticatedActor,
        @Param('provider') provider: string,
    ) {
        await this.usersConnectionService.unlink(actor, provider);
        return { success: true };
    }
}