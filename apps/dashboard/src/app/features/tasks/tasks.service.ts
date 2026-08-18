import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  CreateTaskRequest,
  Task,
  UpdateTaskRequest,
} from '../../core/models/task.model';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  private readonly apiUrl =
    'http://localhost:3000/api/tasks';

  constructor(
    private readonly http: HttpClient,
  ) {}

  getTasks(): Observable<Task[]> {
    return this.http.get<Task[]>(
      this.apiUrl,
    );
  }

  createTask(
    request: CreateTaskRequest,
  ): Observable<Task> {
    return this.http.post<Task>(
      this.apiUrl,
      request,
    );
  }

  updateTask(
    taskId: string,
    request: UpdateTaskRequest,
  ): Observable<Task> {
    return this.http.put<Task>(
      `${this.apiUrl}/${taskId}`,
      request,
    );
  }

  deleteTask(
    taskId: string,
  ): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${taskId}`,
    );
  }
}