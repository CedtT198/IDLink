import { Body, Controller, UseGuards, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, NotFoundException, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SignupDto } from './signup.dto';
import { UpdateUserDto } from './update-user.dto';
import { CredentialsService } from '../credentials/credentials.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/roles.decorator';
import { RolesService } from '../roles/roles.service';

@ApiTags('users')
@Controller('users')
export class UsersController {
    constructor(
        private readonly credentialsService: CredentialsService,
        private readonly usersService: UsersService,
        private readonly rolesService: RolesService,
    ) {}

    @Get('me')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get the current authenticated user. as a developer' })
    async me(@Req() req: Request & { user: { idUser: string; scope: string[]; roles: string[] } }) {
        const user = req.user;

        const foundUser = await this.usersService.findById(user.idUser);
        if (!foundUser) {
            throw new NotFoundException('User not found.');
        }

        let roles = await this.rolesService.getRolesForUser(
            foundUser.idUser,
            process.env.HYDRA_CLIENT_ID ?? ''
        );
        if (!roles) {
            roles = [];
        }

        return {
            id: foundUser.idUser,
            email: foundUser.email,
            name: foundUser.name,
            firstName: foundUser.firstName,
            avatarUrl: foundUser.avatarUrl,
            roles: roles
        };
    }

    @Post('new')
    @ApiOperation({ summary: 'Create a new user either with phone number or email' })
    async signupRegularUser(@Body() dto: SignupDto) {
        console.log('Signup new user');
        const user = await this.usersService.create(dto);
        await this.credentialsService.setPassword(user.idUser, dto.password);
        
        console.log('User created successfuly.');
        return user;
    }
    
    @Post()
    @ApiOperation({ summary: 'Create a new developer user only either with phone number or email' })
    async signup(@Body() dto: SignupDto) {
        console.log('Signup new developer user');
        // return ({
        //     dto: dto,
        //     pass: password
        // })
        const user = await this.usersService.create(dto);
        await this.credentialsService.setPassword(user.idUser, dto.password);
        
        // assign the role 'developer' for all new users
        await this.rolesService.assignDevRole(user.idUser);
        console.log('User developer created successfuly.');

        return user;
    }

    @Get()
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    @Roles('owner')
    @ApiOperation({ summary: 'Get list of all users (pagination + find by email)' })
    findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string,) {
        return this.usersService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
            search,
        );
    }

    @Get(':id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    @Roles('owner', 'developer')
    @ApiOperation({ summary: 'Get one user by his ID' })
    findById(@Param('id', ParseUUIDPipe) id: string) {
        return this.usersService.findById(id);
    }

    @Patch(':id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    @Roles('owner', 'developer')
    @ApiOperation({ summary: 'Edit one user' })
    update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
        return this.usersService.update(id, dto);
    }

    @Delete(':id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    @Roles('owner', 'developer')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one user' })
    delete(@Param('id', ParseUUIDPipe) id: string) {
        return this.usersService.delete(id);
    }
}