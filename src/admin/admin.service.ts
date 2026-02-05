import { Injectable, NotFoundException } from '@nestjs/common';
import { KeycloakAdminService } from '../keycloak/keycloak-admin.service';
import { AssignGroupDto } from './dto/assign-group.dto';
import { AssignRoleDto } from './dto/assign-role.dto';
import { ClientRoleMappingDto } from './dto/client-role-mapping.dto';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateGroupDto } from './dto/create-group.dto';
import { CreateRoleDto } from './dto/create-role.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { RoleCompositeDto } from './dto/role-composite.dto';
import { RoleMappingDto } from './dto/role-mapping.dto';
import { UpdateClientDto } from './dto/update-client.dto';

type KeycloakUser = {
  id?: string;
  username?: string;
  email?: string;
};

type KeycloakGroup = {
  id?: string;
  name?: string;
  path?: string;
};

@Injectable()
export class AdminService {
  constructor(private readonly keycloak: KeycloakAdminService) {}

  private async findUserByUsernameOrEmail(value: string): Promise<KeycloakUser> {
    const kc = await this.keycloak.getClient();

    const direct = await kc.users.find({ username: value });
    if (direct?.length) {
      return direct[0];
    }

    const byEmail = await kc.users.find({ email: value });
    if (byEmail?.length) {
      return byEmail[0];
    }

    const search = await kc.users.find({ search: value, max: 20 });
    const match =
      search.find((user) => user.username === value) ?? search[0];

    if (!match) {
      throw new NotFoundException('User not found');
    }

    return match;
  }

  private async findGroupByName(name: string): Promise<KeycloakGroup> {
    const kc = await this.keycloak.getClient();
    const groups = await kc.groups.find({ search: name, max: 50 });

    if (!groups?.length) {
      throw new NotFoundException('Group not found');
    }

    const target = name.startsWith('/') ? name : `/${name}`;
    return (
      groups.find((group) => group.path === target) ??
      groups.find((group) => group.name === name) ??
      groups[0]
    );
  }

  private async resolveRealmRoles(roleNames: string[]) {
    const kc = await this.keycloak.getClient();
    const roles = await Promise.all(
      roleNames.map((name) => kc.roles.findOneByName({ name })),
    );
    const resolved = roles.filter(Boolean);
    if (resolved.length !== roleNames.length) {
      throw new NotFoundException('One or more roles not found');
    }
    return resolved;
  }

  private async resolveClientRoles(
    clientUuid: string,
    roleNames: string[],
  ) {
    const kc = await this.keycloak.getClient();
    const roles = await Promise.all(
      roleNames.map((name) =>
        kc.clients.findRole({ id: clientUuid, roleName: name }),
      ),
    );
    const resolved = roles.filter(Boolean);
    if (resolved.length !== roleNames.length) {
      throw new NotFoundException('One or more client roles not found');
    }
    return resolved;
  }

  async searchUsers(query: string, max = 20) {
    const kc = await this.keycloak.getClient();
    return kc.users.find({ search: query, max });
  }

  async createUser(dto: CreateUserDto) {
    const kc = await this.keycloak.getClient();
    return kc.users.create({
      username: dto.username,
      email: dto.email,
      enabled: dto.enabled ?? true,
      firstName: dto.firstName,
      lastName: dto.lastName,
    });
  }

  async listUsers(username?: string, email?: string) {
    const kc = await this.keycloak.getClient();
    return kc.users.find({ username, email, max: 100 });
  }

  async getUser(userId: string) {
    const kc = await this.keycloak.getClient();
    const user = await kc.users.findOne({ id: userId });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async deleteUser(userId: string) {
    const kc = await this.keycloak.getClient();
    await kc.users.del({ id: userId });
    return { deleted: true };
  }

  async resetPassword(userId: string, dto: ResetPasswordDto) {
    const kc = await this.keycloak.getClient();
    await kc.users.resetPassword({
      id: userId,
      credential: {
        type: 'password',
        value: dto.newPassword,
        temporary: dto.temporary ?? false,
      },
    });
    return { reset: true };
  }

  async addUserToGroup(userId: string, groupId: string) {
    const kc = await this.keycloak.getClient();
    await kc.users.addToGroup({ id: userId, groupId });
    return { userId, groupId };
  }

  async removeUserFromGroup(userId: string, groupId: string) {
    const kc = await this.keycloak.getClient();
    await kc.users.delFromGroup({ id: userId, groupId });
    return { userId, groupId };
  }

  async addUserRealmRoles(userId: string, dto: RoleMappingDto) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveRealmRoles(dto.roleNames);
    await kc.users.addRealmRoleMappings({ id: userId, roles });
    return { userId, roles: dto.roleNames };
  }

  async removeUserRealmRoles(userId: string, dto: RoleMappingDto) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveRealmRoles(dto.roleNames);
    await kc.users.delRealmRoleMappings({ id: userId, roles });
    return { userId, roles: dto.roleNames };
  }

  async createClient(dto: CreateClientDto) {
    const kc = await this.keycloak.getClient();
    return kc.clients.create({
      clientId: dto.clientId,
      name: dto.name,
      redirectUris: dto.redirectUris,
      publicClient: dto.publicClient ?? false,
      standardFlowEnabled: dto.standardFlowEnabled ?? true,
      directAccessGrantsEnabled: dto.directAccessGrantsEnabled ?? true,
      serviceAccountsEnabled: dto.serviceAccountsEnabled ?? false,
    });
  }

  async updateClient(clientId: string, dto: UpdateClientDto) {
    const kc = await this.keycloak.getClient();
    const existing = await kc.clients.find({ clientId });
    const client = existing?.[0];
    if (!client?.id) {
      throw new NotFoundException('Client not found');
    }

    await kc.clients.update({ id: client.id }, { ...dto });
    return kc.clients.findOne({ id: client.id });
  }

  async getClient(clientId: string) {
    const kc = await this.keycloak.getClient();
    const existing = await kc.clients.find({ clientId });
    const client = existing?.[0];
    if (!client?.id) {
      throw new NotFoundException('Client not found');
    }
    return client;
  }

  async listClients(clientId?: string) {
    const kc = await this.keycloak.getClient();
    return kc.clients.find({ clientId });
  }

  async deleteClient(clientUuid: string) {
    const kc = await this.keycloak.getClient();
    await kc.clients.del({ id: clientUuid });
    return { deleted: true };
  }

  async getClientSecret(clientUuid: string) {
    const kc = await this.keycloak.getClient();
    return kc.clients.getClientSecret({ id: clientUuid });
  }

  async createClientRole(clientUuid: string, roleName: string) {
    const kc = await this.keycloak.getClient();
    return kc.clients.createRole({ id: clientUuid }, { name: roleName });
  }

  async deleteClientRole(clientUuid: string, roleName: string) {
    const kc = await this.keycloak.getClient();
    await kc.clients.delRole({ id: clientUuid, roleName });
    return { deleted: true };
  }

  async addUserClientRoles(
    userId: string,
    clientUuid: string,
    dto: ClientRoleMappingDto,
  ) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveClientRoles(clientUuid, dto.roleNames);
    await kc.users.addClientRoleMappings({
      id: userId,
      clientId: clientUuid,
      roles,
    });
    return { userId, clientUuid, roles: dto.roleNames };
  }

  async removeUserClientRoles(
    userId: string,
    clientUuid: string,
    dto: ClientRoleMappingDto,
  ) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveClientRoles(clientUuid, dto.roleNames);
    await kc.users.delClientRoleMappings({
      id: userId,
      clientId: clientUuid,
      roles,
    });
    return { userId, clientUuid, roles: dto.roleNames };
  }

  async clientRoleUsers(clientUuid: string, roleName: string) {
    const kc = await this.keycloak.getClient();
    return kc.clients.findUsersWithRole({ id: clientUuid, roleName });
  }

  async createGroup(dto: CreateGroupDto) {
    const kc = await this.keycloak.getClient();

    if (dto.parentGroupName) {
      const parent = await this.findGroupByName(dto.parentGroupName);
      if (!parent?.id) {
        throw new NotFoundException('Parent group not found');
      }
      return kc.groups.createChildGroup({ id: parent.id }, { name: dto.name });
    }

    return kc.groups.create({ name: dto.name });
  }

  async listGroups(search?: string) {
    const kc = await this.keycloak.getClient();
    return kc.groups.find({ search, max: 100 });
  }

  async deleteGroup(groupId: string) {
    const kc = await this.keycloak.getClient();
    await kc.groups.del({ id: groupId });
    return { deleted: true };
  }

  async listGroupMembers(groupId: string) {
    const kc = await this.keycloak.getClient();
    return kc.groups.listMembers({ id: groupId, max: 100 });
  }

  async addGroupRealmRoles(groupId: string, dto: RoleMappingDto) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveRealmRoles(dto.roleNames);
    await kc.groups.addRealmRoleMappings({ id: groupId, roles });
    return { groupId, roles: dto.roleNames };
  }

  async removeGroupRealmRoles(groupId: string, dto: RoleMappingDto) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveRealmRoles(dto.roleNames);
    await kc.groups.delRealmRoleMappings({ id: groupId, roles });
    return { groupId, roles: dto.roleNames };
  }

  async assignUserToGroup(dto: AssignGroupDto) {
    const kc = await this.keycloak.getClient();
    const user = await this.findUserByUsernameOrEmail(dto.usernameOrEmail);
    const group = await this.findGroupByName(dto.groupName);

    if (!user?.id || !group?.id) {
      throw new NotFoundException('User or group not found');
    }

    await kc.users.addToGroup({ id: user.id, groupId: group.id });
    return { userId: user.id, groupId: group.id };
  }

  async createRole(dto: CreateRoleDto) {
    const kc = await this.keycloak.getClient();
    return kc.roles.create({
      name: dto.name,
      description: dto.description,
    });
  }

  async listRoles(search?: string) {
    const kc = await this.keycloak.getClient();
    return kc.roles.find({ search });
  }

  async getRole(roleName: string) {
    const kc = await this.keycloak.getClient();
    const role = await kc.roles.findOneByName({ name: roleName });
    if (!role) {
      throw new NotFoundException('Role not found');
    }
    return role;
  }

  async deleteRole(roleName: string) {
    const kc = await this.keycloak.getClient();
    await kc.roles.delByName({ name: roleName });
    return { deleted: true };
  }

  async roleUsers(roleName: string) {
    const kc = await this.keycloak.getClient();
    return kc.roles.findUsersWithRole({ name: roleName });
  }

  async addRoleComposites(roleName: string, dto: RoleCompositeDto) {
    const kc = await this.keycloak.getClient();
    const roles = await this.resolveRealmRoles(dto.roleNames);
    await kc.roles.createComposite({ roleName }, roles);
    return { roleName, composites: dto.roleNames };
  }

  async listRoleComposites(roleName: string) {
    const kc = await this.keycloak.getClient();
    return kc.roles.getCompositeRoles({ roleName });
  }

  async assignRealmRole(dto: AssignRoleDto) {
    const kc = await this.keycloak.getClient();
    const user = await this.findUserByUsernameOrEmail(dto.usernameOrEmail);
    if (!user?.id) {
      throw new NotFoundException('User not found');
    }

    const role = await kc.roles.findOneByName({ name: dto.roleName });
    if (!role) {
      throw new NotFoundException('Role not found');
    }

    await kc.users.addRealmRoleMappings({
      id: user.id,
      roles: [role],
    });

    return { userId: user.id, role: role.name };
  }

  async realmInfo() {
    const kc = await this.keycloak.getClient();
    const realm = kc.realmName;
    return kc.realms.findOne({ realm });
  }

  async events() {
    const kc = await this.keycloak.getClient();
    const realm = kc.realmName;
    return kc.realms.findEvents({ realm });
  }
}
