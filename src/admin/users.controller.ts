import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { ClientRoleMappingDto } from './dto/client-role-mapping.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RoleMappingDto } from './dto/role-mapping.dto';

@ApiTags('Users')
@ApiBearerAuth()
@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private readonly adminService: AdminService) {}

  @Post()
  @ApiOperation({ summary: 'Felhasznalo letrehozasa' })
  createUser(@Body() dto: CreateUserDto) {
    return this.adminService.createUser(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Felhasznalok listazasa / keresese' })
  @ApiQuery({ name: 'username', required: false })
  @ApiQuery({ name: 'email', required: false })
  listUsers(@Query('username') username?: string, @Query('email') email?: string) {
    return this.adminService.listUsers(username, email);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Felhasznalo lekerese ID alapjan' })
  @ApiParam({ name: 'userId' })
  getUser(@Param('userId') userId: string) {
    return this.adminService.getUser(userId);
  }

  @Delete(':userId')
  @ApiOperation({ summary: 'Felhasznalo torlese' })
  @ApiParam({ name: 'userId' })
  deleteUser(@Param('userId') userId: string) {
    return this.adminService.deleteUser(userId);
  }

  @Put(':userId/reset-password')
  @ApiOperation({ summary: 'Jelszo beallitasa / reset' })
  @ApiParam({ name: 'userId' })
  resetPassword(@Param('userId') userId: string, @Body() dto: ResetPasswordDto) {
    return this.adminService.resetPassword(userId, dto);
  }

  @Put(':userId/groups/:groupId')
  @ApiOperation({ summary: 'Felhasznalo csoporthoz adasa' })
  @ApiParam({ name: 'userId' })
  @ApiParam({ name: 'groupId' })
  addUserToGroup(@Param('userId') userId: string, @Param('groupId') groupId: string) {
    return this.adminService.addUserToGroup(userId, groupId);
  }

  @Delete(':userId/groups/:groupId')
  @ApiOperation({ summary: 'Felhasznalo eltavolitasa csoportbol' })
  @ApiParam({ name: 'userId' })
  @ApiParam({ name: 'groupId' })
  removeUserFromGroup(@Param('userId') userId: string, @Param('groupId') groupId: string) {
    return this.adminService.removeUserFromGroup(userId, groupId);
  }

  @Post(':userId/role-mappings/realm')
  @ApiOperation({ summary: 'Felhasznalo realm role hozzarendelese' })
  @ApiParam({ name: 'userId' })
  addUserRealmRoles(@Param('userId') userId: string, @Body() dto: RoleMappingDto) {
    return this.adminService.addUserRealmRoles(userId, dto);
  }

  @Delete(':userId/role-mappings/realm')
  @ApiOperation({ summary: 'Felhasznalo realm role eltavolitasa' })
  @ApiParam({ name: 'userId' })
  removeUserRealmRoles(@Param('userId') userId: string, @Body() dto: RoleMappingDto) {
    return this.adminService.removeUserRealmRoles(userId, dto);
  }

  @Post(':userId/role-mappings/clients/:clientUuid')
  @ApiOperation({ summary: 'Felhasznalohoz client role rendeles' })
  @ApiParam({ name: 'userId' })
  @ApiParam({ name: 'clientUuid' })
  addUserClientRoles(
    @Param('userId') userId: string,
    @Param('clientUuid') clientUuid: string,
    @Body() dto: ClientRoleMappingDto,
  ) {
    return this.adminService.addUserClientRoles(userId, clientUuid, dto);
  }

  @Delete(':userId/role-mappings/clients/:clientUuid')
  @ApiOperation({ summary: 'Client role eltavolitasa felhasznalotol' })
  @ApiParam({ name: 'userId' })
  @ApiParam({ name: 'clientUuid' })
  removeUserClientRoles(
    @Param('userId') userId: string,
    @Param('clientUuid') clientUuid: string,
    @Body() dto: ClientRoleMappingDto,
  ) {
    return this.adminService.removeUserClientRoles(userId, clientUuid, dto);
  }
}
