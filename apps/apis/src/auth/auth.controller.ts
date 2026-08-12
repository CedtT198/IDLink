import { Body, Controller, Post } from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { CredentialsService } from "../credential/credentials.service";
import { UsersService } from "../user/users.service";
import { CreateUserDto } from "../user/create-user.dto";
import { User } from "../user/users.schema";

@ApiTags('auth')
@Controller('auth')
export class AuthController {
    constructor(private readonly credentialsService: CredentialsService, private readonly usersService: UsersService) {}

    @Post()
    @ApiOperation({ summary: 'Log the user with his credentials' })
    login() {}

    @Post('new')
    @ApiOperation({ summary: 'Create a new user either with phone number or email' })
    async signup(@Body() dto: CreateUserDto) {
        // return ({
        //     dto: dto,
        //     pass: password
        // })
        const user = await this.usersService.create(dto);
        this.credentialsService.setPassword(user.idUser, dto.password);

        return user;
    }
}