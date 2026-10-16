import { Body, Controller, UseGuards, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query, NotFoundException, Req, ForbiddenException, BadRequestException, Inject } from '@nestjs/common';
import { ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SignupDto } from './dto/signup.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CredentialsService } from '../credentials/credentials.service';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RolesService } from '../roles/roles.service';
import { User } from './users.schema';
import { PaginatedResult } from '../utils/paginated-results';
import { toApiResponse } from '../utils/serialize-dates.util';
import { Developer } from './developers/developers.schema';
import { DevelopersService } from './developers/developers.service';
import { UsersApplicationService } from '../users-application/users-application.service';
import { type AuthenticatedActor, CurrentActor } from '../auth/decorator/current-actor.decorator';
import { EmailVerificationService } from '../mail-verification/email-verification.service';
import { PasswordResetService } from '../password-reset/password-reset.service';
import { RequestResetPasswordDto } from './dto/request-reset-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { SkipTenantCheck, TenantGuard, TenantSource } from '../auth/guards/tenant.guard';
import { CurrentTenant } from '../auth/decorator/current-tenant.decorator';
import { ApplicationsService } from '../applications/applications.service';
import { HydraAdminService } from '../hydra/hydra-admin.service';
import { TenantsService } from '../tenants/tenants.service';
import { HydraDeveloperIntrospectionGuard } from '../auth/guards/hydra-developer-introspection.guard';
import { HydraAnyIntrospectionGuard } from '../auth/guards/hydra-any-introspection.guard';
import { RequestUser } from '../auth/guards/hydra-introspection.util';
import { HYDRA_PUBLIC_SERVICE } from '../hydra/hydra.module';
import { RateLimit } from '../utils/security/rate-limit';
import { UpdateDeveloperDto } from './developers/dto/update-developer.dto';

@ApiTags('User & dev')
@Controller()
export class UsersController {
    constructor(
        @Inject(HYDRA_PUBLIC_SERVICE)
        private readonly hydraPublic: HydraAdminService,

        private readonly credentialsService: CredentialsService,
        private readonly usersService: UsersService,
        private readonly devService: DevelopersService,
        private readonly rolesService: RolesService,
        private readonly usersAppService: UsersApplicationService,
        private readonly emailVerificationService: EmailVerificationService,
        private readonly passwordResetService: PasswordResetService,
        private readonly appService: ApplicationsService,
        private readonly tenantService: TenantsService,
    ) {}

    @Get('users/me')
    @RateLimit('READ')
    @UseGuards(HydraAnyIntrospectionGuard)
    @ApiOperation({ summary: 'Get the current authenticated identity (user or developer)' })
    async getCurrentIdentity(@Req() req: Request & { user: RequestUser }) {
        console.log("GET CURRENT USER CALLED");

        const { idUser, identityType, clientId } = req.user;
        console.log('identity: '+identityType)

        if (identityType === 'developer') {
            console.log('developer called');
            const foundDev = await this.devService.findById(idUser);
            if (!foundDev) throw new NotFoundException('Developer not found.');

            // console.log('foundDev: ', foundDev);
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

        const roles = (await this.rolesService.getRolesForUser( foundUser.idUser, clientId ?? '')) ?? [];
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
    @SkipTenantCheck()
    @RateLimit('PASSWORD_RESET_REQUEST')
    @ApiOperation({summary:"Request password reset by sending mail",})
    async requestReset(@Body() dto: RequestResetPasswordDto) {
        await this.passwordResetService.requestReset(dto.email);
    }
    
    @Post('developers/reset-password')
    @RateLimit('PASSWORD_RESET_CONFIRM')
    @SkipTenantCheck()
    @ApiOperation({summary:"Reset password",})
    async resetPassword(@Body() dto: ResetPasswordDto) {
        console.log('RESET PASSWORD CALLED');
        await this.passwordResetService.resetPassword(dto.token, dto.password);
        return {
            message: 'Password reset successful',
        };
    }

    @Get('developers/verify-email')
    @RateLimit('EMAIL_VERIFY')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Confirm a developer email from the link sent by email, then redirect to the front' })
    async verifyEmail(@Query('token') token: string) {
        const url = await this.emailVerificationService.confirmAndGetRedirectUrl(token);
        return { url };
    }

    @Post('developers')
    @RateLimit('SIGNUP')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Create a new developer with email+password' })
    async createDev(@Body() dto: SignupDto): Promise<Developer>  {
        console.log('Signup new developer user');
        const dev = await this.devService.create(dto);
        await this.credentialsService.setDevPassword(dev.idDeveloper, dto.password);
        
        await this.emailVerificationService.sendConfirmationEmail({
            kind: 'developer',
            id: dev.idDeveloper,
            email: dev.email!,
            firstName: dev.firstName,
            name: dev.name,
        });

        console.log('Developer created successfuly.');
        return toApiResponse<Developer>(dev);
    }
    
    @Patch('developers/:id')
    @RateLimit('WRITE')
    @UseGuards(HydraDeveloperIntrospectionGuard, RolesGuard)
    @ApiOperation({ summary: 'Edit dev ' })
    async updateDev(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateDeveloperDto ,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<Developer>  {
        if (actor.type !== 'developer' || actor.id !== id) {
            throw new ForbiddenException('Cannot edit another developer.');
        }

        const result = await this.devService.update(id, dto, actor);
        return toApiResponse<Promise<Developer>>(result)
    }



    //END-USER
    @Post('end-users')
    @RateLimit('SIGNUP')
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Create a new user with email+password' })
    async createEndUser(@Query('login_challenge') challenge: string, @Body() dto: SignupDto): Promise<User>  {
        console.log('Signup new user');

        let loginRequest;
        try {
            loginRequest = await this.hydraPublic.getLoginRequest(challenge);
        } catch (error) {
            console.error('Invalid or foreign login_challenge on signup:', error);
            throw new BadRequestException('Invalid or expired login challenge.');
        }

        const app = await this.appService.findByClientId(loginRequest.client.client_id);
        const tenant = await this.tenantService.findById(app.idTenant);

        const user = await this.usersService.create(dto);
        await this.credentialsService.setUserPassword(user.idUser, dto.password);
        await this.usersAppService.create({idApplication: app.idApplication, idUser: user.idUser});

        // await this.emailVerificationService.sendConfirmationEmail({
        //     kind: 'end-user',
        //     id: user.idUser,
        //     email: user.email!,
        //     firstName: user.firstName,
        //     name: user.name,
        // });

        console.log('User created successfuly.');
        return toApiResponse<User>(user);
    }


    @Post('applications/:idApplication/end-user')
    @RateLimit('CREATE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @SkipTenantCheck()
    @ApiOperation({ summary: 'Create new user from UI' })
    async createEndUserFromUI(
        @Param('idApplication', ParseUUIDPipe) id: string,
        @Body() dto: SignupDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<User>  {
        console.log('Create new user');
        await this.appService.assertOwnedByActor(id, actor);

        const user = await this.usersService.create(dto);
        await this.credentialsService.setUserPassword(user.idUser, dto.password);
        await this.usersAppService.create({idApplication: id, idUser: user.idUser});
        
        console.log('User created successfuly.');
        return toApiResponse<User>(user);
    }

    @Get('end-users')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard, TenantGuard)
    @TenantSource({ type: 'query', key: 'idTenant' })
    @ApiQuery({ name: 'idTenant', required: true, type: String, description: 'Tenant ID' })
    @ApiOperation({ summary: 'Get list of all end-users in tenant' })
    async findAll(@CurrentTenant() idTenant: string): Promise<PaginatedResult<User>> {
        const results = await this.usersService.findAllInTenant(idTenant);
        return toApiResponse<Promise<PaginatedResult<User>>>(results);
    }

    @Get('end-users/:id')
    @RateLimit('READ')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Get one end-user by his ID' })
    async findById(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<User>  {
        // FIX: ownership vérifiée dans le service (l'utilisateur doit appartenir
        // à un tenant accessible par l'acteur, ou être l'acteur lui-même).

        console.log('USER BY ID CALLED');
        const result = await this.usersService.findByIdForActor(id, actor);
        return toApiResponse<Promise<User>>(result);
    }

    @Patch('end-users/:id')
    @RateLimit('WRITE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @ApiOperation({ summary: 'Edit one user' })
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() dto: UpdateUserDto,
        @CurrentActor() actor: AuthenticatedActor
    ): Promise<User>  {
        const result = await this.usersService.updateForActor(id, dto, actor);
        return toApiResponse<Promise<User>>(result)
    }

    @Delete('end-users/:id')
    @RateLimit('DELETE')
    @UseGuards(HydraDeveloperIntrospectionGuard)
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Delete one user' })
    async delete(@Param('id', ParseUUIDPipe) id: string, @CurrentActor() actor: AuthenticatedActor): Promise<void> {
        console.log("DELETE USER CALLED");
        return await this.usersService.deleteForActor(id, actor);
    }

    // block
}