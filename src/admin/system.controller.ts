import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { AdminService } from './admin.service';

@ApiTags('System')
@ApiBearerAuth()
@Roles('admin')
@Controller()
export class SystemController {
  constructor(private readonly adminService: AdminService) {}

  @Get()
  @ApiOperation({ summary: 'Realm info' })
  realmInfo() {
    return this.adminService.realmInfo();
  }

  @Get('events')
  @ApiOperation({ summary: 'Event log' })
  events() {
    return this.adminService.events();
  }
}
