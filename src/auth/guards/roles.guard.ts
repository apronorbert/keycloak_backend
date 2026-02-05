import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      return false;
    }

    const roles = new Set<string>();
    const realmRoles: string[] = user?.realm_access?.roles ?? [];
    realmRoles.forEach((role) => roles.add(role));

    const clientId = this.config.get<string>('KEYCLOAK_CLIENT_ID');
    const clientRoles: string[] = clientId
      ? user?.resource_access?.[clientId]?.roles ?? []
      : [];
    clientRoles.forEach((role) => roles.add(role));

    return requiredRoles.every((role) => roles.has(role));
  }
}
