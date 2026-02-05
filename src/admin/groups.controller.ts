import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';
import { CreateGroupDto } from './dto/create-group.dto';
import { RoleMappingDto } from './dto/role-mapping.dto';

@ApiTags('Groups')
@ApiBearerAuth()
@Roles('admin')
@Controller('groups')
export class GroupsController {
  constructor(private readonly adminService: AdminService) {}

  @Post()
  @ApiOperation({ summary: 'Csoport letrehozasa' })
  createGroup(@Body() dto: CreateGroupDto) {
    return this.adminService.createGroup(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Csoportok listazasa' })
  @ApiQuery({ name: 'search', required: false })
  listGroups(@Query('search') search?: string) {
    return this.adminService.listGroups(search);
  }

  @Delete(':groupId')
  @ApiOperation({ summary: 'Csoport torlese' })
  @ApiParam({ name: 'groupId' })
  deleteGroup(@Param('groupId') groupId: string) {
    return this.adminService.deleteGroup(groupId);
  }

  @Get(':groupId/members')
  @ApiOperation({ summary: 'Csoport tagjai' })
  @ApiParam({ name: 'groupId' })
  listMembers(@Param('groupId') groupId: string) {
    return this.adminService.listGroupMembers(groupId);
  }

  @Post(':groupId/role-mappings/realm')
  @ApiOperation({ summary: 'Realm role hozzarendelese csoporthoz' })
  @ApiParam({ name: 'groupId' })
  addRealmRoles(@Param('groupId') groupId: string, @Body() dto: RoleMappingDto) {
    return this.adminService.addGroupRealmRoles(groupId, dto);
  }

  @Delete(':groupId/role-mappings/realm')
  @ApiOperation({ summary: 'Realm role eltavolitasa csoporttol' })
  @ApiParam({ name: 'groupId' })
  removeRealmRoles(
    @Param('groupId') groupId: string,
    @Body() dto: RoleMappingDto,
  ) {
    return this.adminService.removeGroupRealmRoles(groupId, dto);
  }
}
