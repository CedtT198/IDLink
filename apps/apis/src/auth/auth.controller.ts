import { Body, Controller, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CredentialsService } from "../credentials/credentials.service";
import { LoginUserDto } from "../users/login-user.dto";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly credentialsService: CredentialsService) {}

    @Post()
    @ApiOperation({ summary: 'Log the user with his credentials' })
    login(@Body() dto: LoginUserDto) {
        return this.credentialsService.validateCredentials(dto.email, dto.password);
    }
}