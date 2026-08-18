import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { hasPermission } from '@org/auth';
import { Permission, Role } from '@org/data';
import { PERMISSION_KEY } from './require-permission.decorator';

interface AuthenticatedUser {
  id: string;
  email: string;
  role: Role;
  organizationId: string;
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermission = this.reflector.getAllAndOverride<Permission>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermission) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      user?: AuthenticatedUser;
    }>();

    if (!request.user) {
      return false;
    }

    return hasPermission(request.user.role, requiredPermission);
  }
}