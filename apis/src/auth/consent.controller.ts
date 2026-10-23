import { Controller, Get, Inject, Query, Res, UnauthorizedException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { type Response } from 'express';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import { RolesService } from '../roles/roles.service';
import { UsersService } from '../users/users.service';
import { DevelopersService } from '../users/developers/developers.service';
import { LogsService } from '../logs/logs.service';
import { HYDRA_DEVELOPER_SERVICE, HYDRA_PUBLIC_SERVICE } from '../hydra/hydra.module';
import { RateLimit } from '../utils/security/rate-limit';

@ApiTags('Hydra consent')
@Controller()
export class ConsentController {
    constructor(
        @Inject(HYDRA_DEVELOPER_SERVICE)
        private readonly hydraDeveloper: HydraAdminService,
        
        @Inject(HYDRA_PUBLIC_SERVICE)
        private readonly hydraPublic: HydraAdminService,

        private readonly rolesService: RolesService,
        private readonly usersService: UsersService,
        private readonly devService: DevelopersService,
        private readonly logsService: LogsService,
    ) {}
    
    @Get('developer/consent')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: 'Receive the consent_challenge from Hydra; Define the claims body and set it into the ID/Access token' })
    async getConsentDeveloper(@Query('consent_challenge') challenge: string, @Res() res: Response) {
        return this.handleGetConsent(this.hydraDeveloper, challenge, res);
    }

    @Get('public/consent')
    @RateLimit('OAUTH_FLOW')
    @ApiOperation({ summary: 'Receive the consent_challenge from Hydra; Define the claims body and set it into the ID/Access token' })
    async getConsentPublic(@Query('consent_challenge') challenge: string, @Res() res: Response) {
        return this.handleGetConsent(this.hydraPublic, challenge, res);
    }

    private async handleGetConsent(hydra: HydraAdminService, challenge: string, res: Response) {
        console.log("GET CONSENT CALLED");
        const consentRequest = await hydra.getConsentRequest(challenge);

        // SSO
        // if (consentRequest.skip) {
        //     const { redirect_to } = await this.hydraAdmin.acceptConsentRequest(challenge, consentRequest.requested_scope);
        //     return res.redirect(redirect_to);
        // }

        // if dev is login
        const identityType = consentRequest.context?.identityType as 'user' | 'developer' | undefined;
        const idTenant = consentRequest.context?.idTenant as string | undefined;

        console.log(identityType+' called');
        if (identityType === 'developer') {
            const dev = await this.devService.findById(consentRequest.subject);
            if (!dev) { 
                // LOGS
                await this.logsService.record({
                    status: 'FAILURE',
                    type: 'SYSTEM',
                    description: 'Consent denied: unknown developer subject',
                    entityType: 'developers',
                    entityId: consentRequest.subject,
                    metadata: { clientId: consentRequest.client.client_id },
                });
                throw new UnauthorizedException('Developer not found.');
            }

            const idTokenClaims = {
                identityType: 'developer',
                email: dev.email,
                name: dev.name,
                first_name: dev.firstName,
            };
            const accessTokenClaims = { identityType: 'developer' };

            const { redirect_to } = await hydra.acceptConsentRequest(
                challenge,
                consentRequest.requested_scope,
                idTokenClaims,
                accessTokenClaims,
            );

            // LOGS
            await this.logsService.record({
                status: 'SUCCESS',
                type: 'SYSTEM',
                description: `Consent granted for developer "${dev.email}"`,
                entityType: 'developers',
                entityId: dev.idDeveloper,
                actorType: 'developer',
                actorId: dev.idDeveloper,
                metadata: { clientId: consentRequest.client.client_id, scope: consentRequest.requested_scope },
            });

            return res.redirect(redirect_to);
        }

        // if end-user login
        if (!idTenant) {
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: 'Consent denied: missing tenant context for end-user',
                entityType: 'users',
                entityId: consentRequest.subject,
                metadata: { clientId: consentRequest.client.client_id },
            });
            throw new UnauthorizedException('Missing tenant context.');
        }

        const roles = await this.rolesService.getRolesForUser(consentRequest.subject, consentRequest.client.client_id);
        const user = await this.usersService.findByIdInTenant(consentRequest.subject, idTenant);
        if (!user) {
            // LOGS
            await this.logsService.record({
                status: 'FAILURE',
                type: 'SYSTEM',
                description: 'Consent denied: unknown user subject',
                entityType: 'users',
                entityId: consentRequest.subject,
                metadata: { clientId: consentRequest.client.client_id, idTenant  },
            });
            throw new UnauthorizedException('User not found.');
        }

        const idTokenClaims = {
            identityType: 'user',
            idTenant,
            roles,
            email: user.email,
            name: user.name,
            first_name: user.firstName,
        };
        const accessTokenClaims = { identityType: 'user', idTenant, roles };

        const { redirect_to } = await hydra.acceptConsentRequest(
            challenge,
            consentRequest.requested_scope,
            idTokenClaims,
            accessTokenClaims,
        );

        // LOGS
        await this.logsService.record({
            status: 'SUCCESS',
            type: 'SYSTEM',
            description: `Consent granted for user "${user.email}"`,
            entityType: 'users',
            entityId: user.idUser,
            actorType: 'user',
            actorId: user.idUser,
            metadata: { clientId: consentRequest.client.client_id, scope: consentRequest.requested_scope, idTenant },
        });
        return res.redirect(redirect_to);
    }
}
