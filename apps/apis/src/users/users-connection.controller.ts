import { Controller, Get, Delete, Param, UseGuards } from '@nestjs/common';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { CurrentUser } from './current-user.decorator';
import { UsersConnectionService } from './users-connection.service';

@Controller('me/identities')
@UseGuards(HydraIntrospectionGuard)
export class UsersConnectionController {
    constructor(private readonly usersConnectionService: UsersConnectionService) {}

    @Get()
    async getMyIdentities(@CurrentUser() user: { idUser: string }) {
        const identities = await this.usersConnectionService.findAllByIdUser(user.idUser);
        return identities.map(({ provider, creationDate, lastUsedAt }) => ({
            provider,
            creationDate,
            lastUsedAt,
        }));
    }

    @Delete(':provider')
    async unlinkIdentity(@CurrentUser() user: { idUser: string }, @Param('provider') provider: string) {
        await this.usersConnectionService.unlink(user.idUser, provider);
        return { success: true };
    }
}