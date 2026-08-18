import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';

import { Permission, Role } from '@org/data';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PermissionsGuard } from '../auth/permissions.guard';
import { RequirePermission } from '../auth/require-permission.decorator';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksService } from './tasks.service';

interface AuthenticatedRequest {
  user: {
    id: string;
    email: string;
    role: Role;
    organizationId: string;
  };
}

@Controller('tasks')
export class TasksController {
  constructor(
    private readonly tasksService: TasksService,
  ) {}

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission(Permission.TASK_READ)
  @Get()
  findAll(
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.findAll(
      request.user.organizationId,
      request.user.role,
    );
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission(Permission.TASK_CREATE)
  @Post()
  create(
    @Body() body: CreateTaskDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.create(
      body,
      request.user.id,
      request.user.organizationId,
    );
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission(Permission.TASK_UPDATE)
  @Put(':id')
  update(
    @Param('id') taskId: string,
    @Body() body: UpdateTaskDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.update(
      taskId,
      request.user.organizationId,
      request.user.role,
      request.user.id,
      body,
    );
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @RequirePermission(Permission.TASK_DELETE)
  @Delete(':id')
  remove(
    @Param('id') taskId: string,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.tasksService.remove(
      taskId,
      request.user.organizationId,
      request.user.role,
      request.user.id,
    );
  }
}