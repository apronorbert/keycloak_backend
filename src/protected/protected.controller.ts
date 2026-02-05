import { Controller, Get } from '@nestjs/common';
import { Groups } from '../auth/decorators/groups.decorator';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('protected')
export class ProtectedController {
  @Get('role-only')
  @Roles('admin')
  roleOnly() {
    return { ok: true, guard: 'role', required: ['admin'] };
  }

  @Get('group-only')
  @Groups('managers')
  groupOnly() {
    return { ok: true, guard: 'group', required: ['managers'] };
  }

  @Get('role-and-group')
  @Roles('admin')
  @Groups('managers')
  roleAndGroup() {
    return { ok: true, guard: 'role+group', required: ['admin', 'managers'] };
  }
}
