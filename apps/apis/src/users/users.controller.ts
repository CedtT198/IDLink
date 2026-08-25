import { Body, Controller, UseGuards, Delete, Get, HttpCode, HttpStatus, Param, ParseUUIDPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { SignupDto } from './signup.dto';
import { UpdateUserDto } from './update-user.dto';
import { CredentialsService } from '../credentials/credentials.service';
import { HydraIntrospectionGuard } from '../auth/guards/hydra-introspection.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../roles/roles.decorator';

@ApiTags('users')
  @UseGuards(HydraIntrospectionGuard, RolesGuard)
  @Roles('owner', 'developer')
@Controller('users')
export class UsersController {
  constructor(private readonly credentialsService: CredentialsService, private readonly usersService: UsersService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new user either with phone number or email' })
  async signup(@Body() dto: SignupDto) {
    // return ({
    //     dto: dto,
    //     pass: password
    // })
    const user = await this.usersService.create(dto);
    this.credentialsService.setPassword(user.idUser, dto.password);

    return user;
  }

  @Get()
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
  @Roles('owner', 'developer')
  @ApiOperation({ summary: 'Get one user by his ID' })
  findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.findById(id);
  }

  @Patch(':id')
  @Roles('owner', 'developer')
  @ApiOperation({ summary: 'Edit one user' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateUserDto) {
    return this.usersService.update(id, dto);
  }

  @Delete(':id')
  @Roles('owner', 'developer')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete one user' })
  delete(@Param('id', ParseUUIDPipe) id: string) {
    return this.usersService.delete(id);
  }
}