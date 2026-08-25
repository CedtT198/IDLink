import { Body, Controller, Get, Post, Query, Req, Res } from "@nestjs/common";
import type { Request, Response } from 'express';
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CredentialsService } from "../credentials/credentials.service";
import { LoginDto } from "./login.dto";
import { HydraAdminService } from "../hydra/hydra-admin.service";
import passport from "passport";
import { UserIdentitiesService } from "../users/users-identities.service";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(
      private readonly hydraAdmin: HydraAdminService,
      private readonly credentialsService: CredentialsService,
      private readonly identityService: UserIdentitiesService
    ) {}

  @Post()
  @ApiOperation({ summary: "Valid the credentials and confirm login to Hydra" })
  async postLogin(
    @Query('login_challenge') challenge: string,
    @Body() dto: LoginDto,
    @Res() res: Response,
  ) {
    const user = await this.credentialsService.validateCredentials(dto.email, dto.password);
    const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser);

    return res.redirect(redirect_to);
  }

  @Get()
  @ApiOperation({ summary: 'Receive login_challenge from Hydra' })
  async getLogin(@Query('login_challenge') challenge: string, @Res() res: Response) {
    const loginRequest = await this.hydraAdmin.getLoginRequest(challenge);

    if (loginRequest.skip) {
      const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(
        challenge,
        loginRequest.subject,
      );
      return res.redirect(redirect_to);
    }

    // Session non valide : redirige vers la page de login React,
    // qui affichera le formulaire et appellera POST /login avec le challenge.
    // return res.redirect(
    //   `${process.env.FRONTEND_URL}/login?login_challenge=${challenge}`,
    // );

    // Affiche ta page de login avec les boutons "Se connecter avec Google" etc.
    // Chaque bouton pointe vers /login/google?login_challenge=xxx
    return res.render('login', { challenge, clientName: loginRequest.client.client_name });
  }

  @Get('google')
  googleAuth(@Query('login_challenge') challenge: string, @Req() req: Request, @Res() res: Response,) {
    passport.authenticate('google', {
      scope: ['email', 'profile'],
      state: challenge, // le login_challenge voyage dans le param OAuth `state`
    })(req, res);
  }

  // --- Callback après authentification Google ---
  @Get('google/callback')
  googleCallback(@Req() req: Request, @Res() res: Response) {
    passport.authenticate('google', { session: false }, async (err, externalProfile) => {
      if (err || !externalProfile) {
        return res.redirect('/login?error=google_auth_failed');
      }

      const challenge = req.query.state as string;
      const user = await this.identityService.findOrCreateFromExternalProfile(externalProfile);

      const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(challenge, user.idUser);

      return res.redirect(redirect_to);
    })(req, res);
  }
}