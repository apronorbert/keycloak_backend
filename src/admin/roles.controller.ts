import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { RoleCompositeDto } from './dto/role-composite.dto';

@ApiTags('Roles')
@ApiBearerAuth()
@Roles('admin')
@Controller('roles')
export class RolesController {
  constructor(private readonly adminService: AdminService) {}

  @Post()
  @ApiOperation({ summary: 'Realm role letrehozasa' })
  createRole(@Body() dto: CreateRoleDto) {
    return this.adminService.createRole(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Realm role listazasa' })
  listRoles() {
    return this.adminService.listRoles();
  }

  @Get(':roleName')
  @ApiOperation({ summary: 'Realm role lekerese nev alapjan' })
  @ApiParam({ name: 'roleName' })
  getRole(@Param('roleName') roleName: string) {
    return this.adminService.getRole(roleName);
  }

  @Delete(':roleName')
  @ApiOperation({ summary: 'Realm role torlese' })
  @ApiParam({ name: 'roleName' })
  deleteRole(@Param('roleName') roleName: string) {
    return this.adminService.deleteRole(roleName);
  }

  @Get(':roleName/users')
  @ApiOperation({ summary: 'Role-hoz tartozo felhasznalok' })
  @ApiParam({ name: 'roleName' })
  roleUsers(@Param('roleName') roleName: string) {
    return this.adminService.roleUsers(roleName);
  }

  @Post(':roleName/composites')
  @ApiOperation({ summary: 'Role composite role-hoz adasa' })
  @ApiParam({ name: 'roleName' })
  addComposites(
    @Param('roleName') roleName: string,
    @Body() dto: RoleCompositeDto,
  ) {
    return this.adminService.addRoleComposites(roleName, dto);
  }

  @Get(':roleName/composites')
  @ApiOperation({ summary: 'Composite role-ok listazasa' })
  @ApiParam({ name: 'roleName' })
  listComposites(@Param('roleName') roleName: string) {
    return this.adminService.listRoleComposites(roleName);
  }
}
