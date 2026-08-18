import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Permission, Role } from '@org/data';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermission } from '../auth/require-permission.decorator';
import { AuditService } from './audit.service';

interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
    role: Role;
    organizationId: string;
  };
}

@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission(Permission.AUDIT_READ)
  @Get()
  getAuditLogs(@Req() request: AuthenticatedRequest) {
    return this.auditService.findAll(
      request.user.organizationId,
    );
  }
}