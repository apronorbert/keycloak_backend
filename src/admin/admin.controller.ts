import { Body, Controller, Get, Param, Post, Put, Query } from '@nestjs/common';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { AssignGroupDto } from './dto/assign-group.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateClientDto } from './dto/update-client.dto';

@Controller('admin')
@Roles('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('users/search')
  searchUsers(@Query('query') query: string, @Query('max') max?: string) {
    return this.adminService.searchUsers(query, max ? Number(max) : 20);
  }

  @Post('groups')
  createGroup(@Body() dto: CreateGroupDto) {
    return this.adminService.createGroup(dto);
  }

  @Get('groups')
  listGroups(@Query('search') search?: string) {
    return this.adminService.listGroups(search);
  }

  @Post('groups/assign')
  assignGroup(@Body() dto: AssignGroupDto) {
    return this.adminService.assignUserToGroup(dto);
  }

  @Post('roles')
  createRole(@Body() dto: CreateRoleDto) {
    return this.adminService.createRole(dto);
  }

  @Get('roles')
  listRoles(@Query('search') search?: string) {
    return this.adminService.listRoles(search);
  }

  @Post('roles/assign')
  assignRole(@Body() dto: AssignRoleDto) {
    return this.adminService.assignRealmRole(dto);
  }

  @Post('clients')
  createClient(@Body() dto: CreateClientDto) {
    return this.adminService.createClient(dto);
  }

  @Get('clients/:clientId')
  getClient(@Param('clientId') clientId: string) {
    return this.adminService.getClient(clientId);
  }

  @Put('clients/:clientId')
  updateClient(
    @Param('clientId') clientId: string,
    @Body() dto: UpdateClientDto,
  ) {
    return this.adminService.updateClient(clientId, dto);
  }
}
