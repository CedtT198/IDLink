import { Body, Controller, UseGuards, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, NotFoundException, Redirect, Req } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SignupDto } from './dto/signup.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CredentialsService } from '../credentials/credentials.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/decorator/roles.decorator';
import { RolesService } from '../roles/roles.service';
import { User } from './users.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { Developer } from './developers/developers.schema';
import { DevelopersService } from './developers/developers.service';
import { UsersApplicationService } from '../users-application/users-application.service';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { EmailVerificationService } from './developers/mail-verification/email-verification.service';
import { PasswordResetService } from './developers/password-reset/password-reset.service';
import { RequestResetPasswordDto } from './dto/request-reset-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';

@ApiTags('User & dev')
@Controller()
export class UsersController {
    constructor(
        private readonly credentialsService: CredentialsService,
        private readonly usersService: UsersService,
        private readonly devService: DevelopersService,
        private readonly rolesService: RolesService,
        private readonly usersAppService: UsersApplicationService,
        private readonly emailVerificationService: EmailVerificationService,
        private readonly passwordResetService: PasswordResetService,
    ) {}

    @Get('users/me')
    @UseGuards(HydraIntrospectionGuard)
    @ApiOperation({ summary: 'Get the current authenticated identity (user or developer)' })
    async getCurrentIdentity(@Req() req: Request & { user: { idUser: string; scope: string[]; identityType: 'user' | 'developer' } }) {
        console.log("GET CURRENT USER CALLED");

        const { idUser, identityType } = req.user;
        console.log('identity: '+identityType)

        if (identityType === 'developer') {
            console.log('developer called');
            const foundDev = await this.devService.findById(idUser);
            if (!foundDev) throw new NotFoundException('Developer not found.');

            console.log('foundDev: ', foundDev);
            return {
                type: 'developer' as const,
                id: foundDev.idDeveloper,
                email: foundDev.email,
                emailVerified: foundDev.emailVerified,
                name: foundDev.name,
                firstName: foundDev.firstName,
                creationDate: foundDev.creationDate,
                avatarUrl: foundDev.avatarUrl,
                updateDate: foundDev.updateDate,
            };
        }

        console.log('user called');
        const foundUser = await this.usersService.findById(idUser);
        if (!foundUser) throw new NotFoundException('User not found.');

        const roles = (await this.rolesService.getRolesForUser(
            foundUser.idUser,
            process.env.HYDRA_CLIENT_ID ?? '',
        )) ?? [];

        return {
            type: 'user' as const,
            id: foundUser.idUser,
            email: foundUser.email,
            emailVerified: foundUser.emailVerified,
            name: foundUser.name,
            firstName: foundUser.firstName,
            phoneNumber: foundUser.phoneNumber,
            avatarUrl: foundUser.avatarUrl,
            creationDate: foundUser.creationDate,
            updateDate: foundUser.updateDate,
            roles,
        };
    }
    

    // DEVELOPER
    @Post('developers/request-reset-password')
    @ApiOperation({summary:"Request password reset by sending mail",})
    async requestReset(@Body() dto: RequestResetPasswordDto) {
        await this.passwordResetService.requestReset(dto.email);
    }
    
    @Post('developers/reset-password')
    @ApiOperation({summary:"Reset password",})
    async resetPassword(@Body() dto: ResetPasswordDto) {
        console.log('RESET PASSWORD CALLED');
        await this.passwordResetService.resetPassword(dto.token, dto.password);
        return {
            message: 'Password reset successful',
        };
    }

    @Get('developers/verify-email')
    @ApiOperation({ summary: 'Confirm a developer email from the link sent by email, then redirect to the front' })
    async verifyEmail(@Query('token') token: string) {
        const url = await this.emailVerificationService.confirmAndGetRedirectUrl(token);
        return { url };
    }

    @Post('developers')
    @ApiOperation({ summary: 'Create a new developer user with phone number or email' })
    async createDev(@Body() dto: SignupDto): Promise<Developer>  {
        console.log('Signup new developer user');
        const dev = await this.devService.create(dto);
        await this.credentialsService.setDevPassword(dev.idDeveloper, dto.password);
        
        this.emailVerificationService.sendConfirmationEmail(dev);

        console.log('Developer created successfuly.');
        return toApiResponse<Developer>(dev);
    }
    
    @Patch('developers/:id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    // @Roles('owner', 'developer')
    @ApiOperation({ summary: 'Edit one user' })
    updateDev(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateUserDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Developer>  {
        const result = this.devService.update(id, dto, actor);
        return toApiResponse<Promise<Developer>>(result)
    }



    //USER
    @Post('applications/:idApplication/user')
    @ApiOperation({ summary: 'Create new user from UI' })
    async createUserFromUI(@Param('idApplication', ParseUUIDPipe) id: string, @Body() dto: SignupDto): Promise<User>  {
        console.log('Create new user');
        const user = await this.usersService.create(dto);
        await this.credentialsService.setUserPassword(user.idUser, dto.password);
        await this.usersAppService.create({idApplication: id, idUser: user.idUser});
        
        console.log('User created successfuly.');
        return toApiResponse<User>(user);
    }

    @Get('users')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    // @Roles('owner')
    @ApiOperation({ summary: 'Get list of all users paginated with filter: find by email)' })
    findAll(@Query('page') page?: string, @Query('limit') limit?: string, @Query('search') search?: string): Promise<PaginatedResult<User>> {
        const results = this.usersService.findAll(
            page ? parseInt(page, 10) : 1,
            limit ? parseInt(limit, 10) : 20,
            search,
        );
        return toApiResponse<Promise<PaginatedResult<User>>>(results);
    }

    @Get('users/:id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    // @Roles('owner', 'developer')
    @ApiOperation({ summary: 'Get one user by his ID' })
    async findById(@Param('id', ParseUUIDPipe) id: string): Promise<User>  {
        console.log('USER BY ID CALLED');
        const result = await this.usersService.findById(id);
        console.log(result);
        return toApiResponse<Promise<User>>(result);
    }

    @Patch('users/:id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    // @Roles('owner', 'developer')
    @ApiOperation({ summary: 'Edit one user' })
    updateUser(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateUserDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<User>  {
        const result = this.usersService.update(id, dto, actor);
        return toApiResponse<Promise<User>>(result)
    }

    @Delete('users/:id')
    @UseGuards(HydraIntrospectionGuard, RolesGuard)
    // @Roles('owner', 'developer')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one user' })
    delete(@Param('id', ParseUUIDPipe) id: string, @CurrentActor() actor: AuthenticatedActor): Promise<void> {
        return this.usersService.delete(id, actor);
    }
}