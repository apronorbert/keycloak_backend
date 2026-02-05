import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GROUPS_KEY } from '../decorators/groups.decorator';

@Injectable()
export class GroupsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredGroups = this.reflector.getAllAndOverride<string[]>(
      GROUPS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredGroups || requiredGroups.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      return false;
    }

    const userGroups: string[] = user?.groups ?? [];
    const normalized = userGroups.map((group) =>
      group.startsWith('/') ? group : `/${group}`,
    );

    return requiredGroups.every((group) => {
      const target = group.startsWith('/') ? group : `/${group}`;
      return normalized.includes(target);
    });
  }
}
