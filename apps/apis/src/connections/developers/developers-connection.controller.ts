import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { HydraIntrospectionGuard } from '../../auth/guards/hydra-introspection.guard';
import { type AuthenticatedActor, CurrentActor } from '../../auth/decorator/current-actor.decorator';
import { DevelopersConnectionService } from './developers-connection.service';

@ApiTags('Users connections')
@Controller('me/identities')
export class DevelopersConnectionController {
    constructor(private readonly devConnService: DevelopersConnectionService) {}

    @Get()
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get connections with all provider of an user by his ID' })
    async getMyIdentities(@CurrentActor() user: AuthenticatedActor) {
        const identities = await this.devConnService.findAllByIdDev(user.id);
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
        await this.devConnService.unlink(actor, provider);
        return { success: true };
    }
}