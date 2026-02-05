import { Module } from '@nestjs/common';
import { KeycloakModule } from '../keycloak/keycloak.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UsersController } from './users.controller';
import { GroupsController } from './groups.controller';
import { RolesController } from './roles.controller';
import { ClientsController } from './clients.controller';
import { SystemController } from './system.controller';

@Module({
  imports: [KeycloakModule],
  controllers: [
    AdminController,
    UsersController,
    GroupsController,
    RolesController,
    ClientsController,
    SystemController,
  ],
  providers: [AdminService],
})
export class AdminModule {}
