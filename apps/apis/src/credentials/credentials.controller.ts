// import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
// import { ApiOperation, ApiTags } from '@nestjs/swagger';
// import { CredentialsService } from './credentials.service';
 
// @ApiTags('credentials')
// @Controller('users/:idUser/password')
// export class CredentialsController {
//   constructor(private readonly credentialsService: CredentialsService) {}
 
//   @Post()
//   @ApiOperation({summary:"Signup. Non protégé volontairement pour le dev/test — à restreindre avant la prod (vérification email, ou étape de signup contrôlée).",})
//   async setPassword(@Param('idUser', ParseUUIDPipe) idUser: string,@Body() dto: SetPasswordDto) {
//     await this.credentialsService.setPassword(idUser, dto.password);
//     return { message: 'Mot de passe défini avec succès' };
//   }
// }
 
