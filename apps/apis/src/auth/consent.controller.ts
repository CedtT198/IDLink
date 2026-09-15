import { Controller, Get, Query, Res, UnauthorizedException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { type Response } from 'express';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import { RolesService } from '../roles/roles.service';
import { UsersService } from '../users/users.service';
import { DevelopersService } from '../users/developers/developers.service';

@ApiTags('Hydra consent')
@Controller('consent')
export class ConsentController {
    constructor(
        private readonly hydraAdmin: HydraAdminService,
        private readonly rolesService: RolesService,
        private readonly usersService: UsersService,
        private readonly devService: DevelopersService,
    ) {}

    @Get('test')
    async test() {
        return "ok bruh";
    }

    /**
     * Pour ton propre frontend (client "de confiance"), on peut auto-accepter
     * les scopes sans demander confirmation à l'utilisateur. Pour de vraies
     * apps tierces plus tard, tu afficherais ici un écran "AppX veut accéder à
     * votre profil" avant d'accepter.
     */
    @Get()
    @ApiOperation({ summary: 'Receive the consent_challenge from Hydra; Define the claims body and set it into the ID/Access token' })
    async getConsent(@Query('consent_challenge') challenge: string, @Res() res: Response) {
        console.log("GET CONSENT CALLED");
        const consentRequest = await this.hydraAdmin.getConsentRequest(challenge);

        // SSO
        // if (consentRequest.skip) {
        //     const { redirect_to } = await this.hydraAdmin.acceptConsentRequest(challenge, consentRequest.requested_scope);
        //     return res.redirect(redirect_to);
        // }

        // if dev is login
        const identityType = consentRequest.context?.identityType as 'user' | 'developer' | undefined;

        console.log(identityType+' called');
        if (identityType === 'developer') {
            const dev = await this.devService.findById(consentRequest.subject);
            if (!dev) throw new UnauthorizedException('Developer not found.');

            const idTokenClaims = {
                identityType: 'developer',
                email: dev.email,
                name: dev.name,
                first_name: dev.firstName,
            };
            const accessTokenClaims = { identityType: 'developer' };

            const { redirect_to } = await this.hydraAdmin.acceptConsentRequest(
                challenge,
                consentRequest.requested_scope,
                idTokenClaims,
                accessTokenClaims,
            );
            return res.redirect(redirect_to);
        }

        // if end-user login
        const roles = await this.rolesService.getRolesForUser(consentRequest.subject, consentRequest.client.client_id);
        const user = await this.usersService.findById(consentRequest.subject);
        if (!user) throw new UnauthorizedException('User not found.');

        const idTokenClaims = {
            identityType: 'user',
            roles,
            email: user.email,
            name: user.name,
            first_name: user.firstName,
        };
        const accessTokenClaims = { identityType: 'user', roles };

        const { redirect_to } = await this.hydraAdmin.acceptConsentRequest(
            challenge,
            consentRequest.requested_scope,
            idTokenClaims,
            accessTokenClaims,
        );
        return res.redirect(redirect_to);
    }
}
