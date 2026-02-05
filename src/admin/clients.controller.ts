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
import { CreateClientDto } from './dto/create-client.dto';
import { CreateClientRoleDto } from './dto/create-client-role.dto';

@ApiTags('Clients')
@ApiBearerAuth()
@Roles('admin')
@Controller('clients')
export class ClientsController {
  constructor(private readonly adminService: AdminService) {}

  @Post()
  @ApiOperation({ summary: 'Client letrehozasa' })
  createClient(@Body() dto: CreateClientDto) {
    return this.adminService.createClient(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Clientek listazasa / lekerese clientId alapjan' })
  @ApiQuery({ name: 'clientId', required: false })
  listClients(@Query('clientId') clientId?: string) {
    return this.adminService.listClients(clientId);
  }

  @Delete(':clientUuid')
  @ApiOperation({ summary: 'Client torlese' })
  @ApiParam({ name: 'clientUuid' })
  deleteClient(@Param('clientUuid') clientUuid: string) {
    return this.adminService.deleteClient(clientUuid);
  }

  @Get(':clientUuid/client-secret')
  @ApiOperation({ summary: 'Client secret lekerese' })
  @ApiParam({ name: 'clientUuid' })
  getClientSecret(@Param('clientUuid') clientUuid: string) {
    return this.adminService.getClientSecret(clientUuid);
  }

  @Post(':clientUuid/roles')
  @ApiOperation({ summary: 'Client role letrehozasa' })
  @ApiParam({ name: 'clientUuid' })
  createClientRole(
    @Param('clientUuid') clientUuid: string,
    @Body() dto: CreateClientRoleDto,
  ) {
    return this.adminService.createClientRole(clientUuid, dto.roleName);
  }

  @Delete(':clientUuid/roles/:roleName')
  @ApiOperation({ summary: 'Client role torlese' })
  @ApiParam({ name: 'clientUuid' })
  @ApiParam({ name: 'roleName' })
  deleteClientRole(
    @Param('clientUuid') clientUuid: string,
    @Param('roleName') roleName: string,
  ) {
    return this.adminService.deleteClientRole(clientUuid, roleName);
  }

  @Get(':clientUuid/roles/:roleName/users')
  @ApiOperation({ summary: 'Client role felhasznaloi' })
  @ApiParam({ name: 'clientUuid' })
  @ApiParam({ name: 'roleName' })
  clientRoleUsers(
    @Param('clientUuid') clientUuid: string,
    @Param('roleName') roleName: string,
  ) {
    return this.adminService.clientRoleUsers(clientUuid, roleName);
  }
}
