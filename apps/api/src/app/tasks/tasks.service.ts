import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Role, TaskStatus } from '@org/data';
import { AuditService } from '../audit/audit.service';
import { Organization } from '../organizations/entities/organization.entity';
import { Task } from './entities/task.entity';

interface CreateTaskInput {
  title: string;
  description?: string;
  category?: string;
}

interface UpdateTaskInput {
  title?: string;
  description?: string | null;
  category?: string;
  status?: TaskStatus;
}

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,

    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,

    private readonly auditService: AuditService,
  ) {}

  async findAll(
    organizationId: string,
    role: Role,
  ): Promise<Task[]> {
    const organizationIds =
      await this.getAccessibleOrganizationIds(
        organizationId,
        role,
      );

    return this.taskRepository
      .createQueryBuilder('task')
      .leftJoinAndSelect('task.owner', 'owner')
      .leftJoinAndSelect(
        'task.organization',
        'organization',
      )
      .where(
        'organization.id IN (:...organizationIds)',
        { organizationIds },
      )
      .orderBy('task.createdAt', 'DESC')
      .getMany();
  }

  async create(
    input: CreateTaskInput,
    userId: string,
    organizationId: string,
  ): Promise<Task> {
    const task = this.taskRepository.create({
      title: input.title,
      description: input.description ?? null,
      category: input.category?.trim() || 'Work',
      status: TaskStatus.TODO,
      owner: {
        id: userId,
      },
      organization: {
        id: organizationId,
      },
    });

    const savedTask =
      await this.taskRepository.save(task);

    await this.auditService.create({
      action: 'CREATE',
      resourceType: 'TASK',
      resourceId: savedTask.id,
      userId,
      organizationId,
      details: `Created task "${savedTask.title}"`,
    });

    return savedTask;
  }

  async update(
    taskId: string,
    organizationId: string,
    role: Role,
    userId: string,
    input: UpdateTaskInput,
  ): Promise<Task> {
    const accessibleOrganizationIds =
      await this.getAccessibleOrganizationIds(
        organizationId,
        role,
      );

    const task =
      await this.taskRepository
        .createQueryBuilder('task')
        .leftJoinAndSelect(
          'task.owner',
          'owner',
        )
        .leftJoinAndSelect(
          'task.organization',
          'organization',
        )
        .where('task.id = :taskId', { taskId })
        .andWhere(
          'organization.id IN (:...accessibleOrganizationIds)',
          { accessibleOrganizationIds },
        )
        .getOne();

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    if (input.title !== undefined) {
      task.title = input.title;
    }

    if (input.description !== undefined) {
      task.description = input.description;
    }

    if (input.category !== undefined) {
      task.category =
        input.category.trim() || 'Work';
    }

    if (input.status !== undefined) {
      task.status = input.status;
    }

    const savedTask =
      await this.taskRepository.save(task);

    await this.auditService.create({
      action: 'UPDATE',
      resourceType: 'TASK',
      resourceId: savedTask.id,
      userId,
      organizationId,
      details: `Updated task "${savedTask.title}"`,
    });

    return savedTask;
  }

  async remove(
    taskId: string,
    organizationId: string,
    role: Role,
    userId: string,
  ): Promise<void> {
    const accessibleOrganizationIds =
      await this.getAccessibleOrganizationIds(
        organizationId,
        role,
      );

    const task =
      await this.taskRepository
        .createQueryBuilder('task')
        .leftJoinAndSelect(
          'task.organization',
          'organization',
        )
        .where('task.id = :taskId', { taskId })
        .andWhere(
          'organization.id IN (:...accessibleOrganizationIds)',
          { accessibleOrganizationIds },
        )
        .getOne();

    if (!task) {
      throw new NotFoundException(
        'Task not found',
      );
    }

    const taskTitle = task.title;

    await this.taskRepository.remove(task);

    await this.auditService.create({
      action: 'DELETE',
      resourceType: 'TASK',
      resourceId: taskId,
      userId,
      organizationId,
      details: `Deleted task "${taskTitle}"`,
    });
  }

  private async getAccessibleOrganizationIds(
    organizationId: string,
    role: Role,
  ): Promise<string[]> {
    if (role === Role.VIEWER) {
      return [organizationId];
    }

    const organization =
      await this.organizationRepository.findOne({
        where: {
          id: organizationId,
        },
        relations: {
          children: true,
        },
      });

    if (!organization) {
      return [organizationId];
    }

    return [
      organization.id,
      ...organization.children.map(
        (child) => child.id,
      ),
    ];
  }
}