import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { AuditLog } from './entities/audit-log.entity';

interface CreateAuditLogInput {
  action: string;
  resourceType: string;
  resourceId: string;
  userId: string;
  organizationId: string;
  details?: string | null;
}

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async create(input: CreateAuditLogInput): Promise<AuditLog> {
    const auditLog = this.auditLogRepository.create({
      action: input.action,
      resourceType: input.resourceType,
      resourceId: input.resourceId,
      user: {
        id: input.userId,
      },
      organization: {
        id: input.organizationId,
      },
      details: input.details ?? null,
    });

    return this.auditLogRepository.save(auditLog);
  }

  findAll(organizationId: string): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      where: {
        organization: {
          id: organizationId,
        },
      },
      relations: {
        user: true,
        organization: true,
      },
      order: {
        createdAt: 'DESC',
      },
    });
  }
}