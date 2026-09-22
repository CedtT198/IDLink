// import { Body, Controller, Param, ParseUUIDPipe, Post } from '@nestjs/common';
// import { ApiOperation, ApiTags } from '@nestjs/swagger';
// import { CredentialsService } from './credentials.service';
 
// @ApiTags('credentials')
// @Controller('credentials')
// export class CredentialsController {
//     constructor(private readonly credentialsService: CredentialsService) {}
    
//     // DEVELOPERS
//     @Post()
//     @ApiOperation({summary:"Update",})
//     async setPassword(@Body() dto: { idDev: string, password: string }) {
//         await this.credentialsService.setDevPassword(dto.idDev, dto.password);
//         return { message: 'Mot de passe défini avec succès' };
//     }
// }
 
