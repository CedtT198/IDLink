import { Body, Controller, Get, Post, Query, Res } from "@nestjs/common";
import { type Response } from 'express';
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CredentialsService } from "../credentials/credentials.service";
import { LoginDto } from "./login.dto";
import { HydraAdminService } from "../hydra/hydra-admin.service";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly hydraAdmin: HydraAdminService, private readonly credentialsService: CredentialsService) {}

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
    return res.redirect(
      `${process.env.FRONTEND_URL}/login?login_challenge=${challenge}`,
    );
  }

  @Post()
  @ApiOperation({ summary: "Valid the credentials and confirm login to Hydra" })
  async postLogin(
    @Query('login_challenge') challenge: string,
    @Body() dto: LoginDto,
    @Res() res: Response,
  ) {
    const user = await this.credentialsService.validateCredentials(
      dto.email,
      dto.password,
    );

    const { redirect_to } = await this.hydraAdmin.acceptLoginRequest(
      challenge,
      user.idUser,
    );

    return res.redirect(redirect_to);
  }
}