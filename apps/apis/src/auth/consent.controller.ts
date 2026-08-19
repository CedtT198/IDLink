import { Controller, Get, Query, Res } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { type Response } from 'express';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import { ApplicationRolesService } from '../roles/application-roles.service';

@ApiTags('hydra-consent')
@Controller('consent')
export class ConsentController {
  constructor(private readonly hydraAdmin: HydraAdminService, private readonly applicationRolesService: ApplicationRolesService) {}

  /**
   * Pour ton propre frontend (client "de confiance"), on peut auto-accepter
   * les scopes sans demander confirmation à l'utilisateur. Pour de vraies
   * apps tierces plus tard, tu afficherais ici un écran "AppX veut accéder à
   * votre profil" avant d'accepter.
   */
  @Get()
  @ApiOperation({ summary: 'Receive the consent_challenge from Hydra' })
  async getConsent(@Query('consent_challenge') challenge: string, @Res() res: Response) {
    const consentRequest = await this.hydraAdmin.getConsentRequest(challenge);

    if (consentRequest.skip) {
      const { redirect_to } = await this.hydraAdmin.acceptConsentRequest(
        challenge,
        consentRequest.requested_scope,
      );
      return res.redirect(redirect_to);
    }

    
    // Claims injectés dans l'id_token / access token — évite à chaque
    // resource server de retaper la base pour connaître l'email de l'utilisateur.
      const roles = await this.applicationRolesService.getRolesForUser(consentRequest.subject, consentRequest.client.client_id);

    const sessionClaims = {
      sub: consentRequest.subject,
      roles,
    };

    const { redirect_to } = await this.hydraAdmin.acceptConsentRequest(
      challenge,
      consentRequest.requested_scope,
      sessionClaims,
    );

    return res.redirect(redirect_to);
  }
}
