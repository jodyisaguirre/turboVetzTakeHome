import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  Component,
  HostListener,
  OnInit,
  computed,
  signal,
} from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';

import { AuthService } from '../../core/auth/auth.service';
import {
  Task,
  TaskStatus,
} from '../../core/models/task.model';
import { TasksService } from './tasks.service';

type SortOption =
  | 'NEWEST'
  | 'OLDEST'
  | 'TITLE_ASC'
  | 'TITLE_DESC';

@Component({
  selector: 'app-tasks',
  imports: [
    ReactiveFormsModule,
    DatePipe,
  ],
  templateUrl: './tasks.html',
  styleUrl: './tasks.css',
})
export class Tasks implements OnInit {
  readonly tasks = signal<Task[]>([]);
  readonly isLoading = signal(true);
  readonly isSaving = signal(false);

  readonly deletingTaskId =
    signal<string | null>(null);

  readonly deleteConfirmationTask =
    signal<Task | null>(null);

  readonly editingTaskId =
    signal<string | null>(null);

  readonly errorMessage =
    signal<string | null>(null);

  readonly formErrorMessage =
    signal<string | null>(null);

  readonly searchTerm = signal('');
  readonly statusFilter =
    signal<TaskStatus | 'ALL'>('ALL');

  readonly categoryFilter =
    signal<string>('ALL');

  readonly sortOption =
    signal<SortOption>('NEWEST');

  readonly draggedTaskId =
    signal<string | null>(null);

  readonly taskStatuses: TaskStatus[] = [
    'TODO',
    'IN_PROGRESS',
    'DONE',
  ];

  readonly categories = [
    'Work',
    'Personal',
    'Operations',
    'Other',
  ];

  readonly taskForm;

  readonly filteredTasks = computed(() => {
    const search =
      this.searchTerm()
        .trim()
        .toLowerCase();

    const status =
      this.statusFilter();

    const category =
      this.categoryFilter();

    const sort =
      this.sortOption();

    const filtered =
      this.tasks().filter((task) => {
        const matchesSearch =
          !search ||
          task.title
            .toLowerCase()
            .includes(search) ||
          (task.description ?? '')
            .toLowerCase()
            .includes(search) ||
          task.owner.email
            .toLowerCase()
            .includes(search);

        const matchesStatus =
          status === 'ALL' ||
          task.status === status;

        const matchesCategory =
          category === 'ALL' ||
          task.category === category;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesCategory
        );
      });

    return [...filtered].sort(
      (a, b) => {
        switch (sort) {
          case 'OLDEST':
            return (
              new Date(a.createdAt).getTime() -
              new Date(b.createdAt).getTime()
            );

          case 'TITLE_ASC':
            return a.title.localeCompare(
              b.title,
            );

          case 'TITLE_DESC':
            return b.title.localeCompare(
              a.title,
            );

          case 'NEWEST':
          default:
            return (
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
            );
        }
      },
    );
  });

  readonly totalCount = computed(
    () => this.tasks().length,
  );

  readonly completedCount = computed(
    () =>
      this.tasks().filter(
        (task) => task.status === 'DONE',
      ).length,
  );

  readonly completionPercentage =
    computed(() => {
      const total = this.totalCount();

      if (!total) {
        return 0;
      }

      return Math.round(
        (this.completedCount() /
          total) *
          100,
      );
    });

  readonly todoCount = computed(
    () =>
      this.tasks().filter(
        (task) => task.status === 'TODO',
      ).length,
  );

  readonly inProgressCount = computed(
    () =>
      this.tasks().filter(
        (task) =>
          task.status === 'IN_PROGRESS',
      ).length,
  );

  readonly doneCount = computed(
    () =>
      this.tasks().filter(
        (task) => task.status === 'DONE',
      ).length,
  );

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly tasksService: TasksService,
    readonly authService: AuthService,
  ) {
    this.taskForm =
      this.formBuilder.nonNullable.group({
        title: [
          '',
          [
            Validators.required,
            Validators.maxLength(200),
          ],
        ],

        description: [
          '',
          [
            Validators.maxLength(2000),
          ],
        ],

        category: [
          'Work',
          Validators.required,
        ],

        status: [
          'TODO' as TaskStatus,
          Validators.required,
        ],
      });
  }

  ngOnInit(): void {
    this.loadTasks();
  }

  @HostListener(
    'window:keydown',
    ['$event'],
  )
  handleKeyboardShortcut(
    event: KeyboardEvent,
  ): void {
    const target =
      event.target as HTMLElement;

    const isTyping =
      target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable;

    const key = event.key;

    if (!key) {
      return;
    }

    if (
      key === '/' &&
      !isTyping
    ) {
      event.preventDefault();

      document
        .getElementById('task-search')
        ?.focus();

      return;
    }

    if (
      key.toLowerCase() === 'n' &&
      !isTyping &&
      this.authService.canManageTasks()
    ) {
      event.preventDefault();

      this.startCreateTask();
    }
  }

  get titleControl() {
    return this.taskForm.controls.title;
  }

  get descriptionControl() {
    return this.taskForm.controls.description;
  }

  get categoryControl() {
    return this.taskForm.controls.category;
  }

  get isEditing(): boolean {
    return this.editingTaskId() !== null;
  }

  loadTasks(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.tasksService.getTasks().subscribe({
      next: (tasks) => {
        this.tasks.set(tasks);
        this.isLoading.set(false);
      },

      error: (error: HttpErrorResponse) => {
        this.isLoading.set(false);

        this.errorMessage.set(
          this.getErrorMessage(
            error,
            'Unable to load tasks. Please try again.',
          ),
        );
      },
    });
  }

  startCreateTask(): void {
    if (
      !this.authService.canManageTasks()
    ) {
      return;
    }

    this.resetForm();

    document
      .getElementById('task-title')
      ?.focus();
  }

  submitTask(): void {
    if (
      !this.authService.canManageTasks()
    ) {
      return;
    }

    this.formErrorMessage.set(null);

    if (this.taskForm.invalid) {
      this.taskForm.markAllAsTouched();
      return;
    }

    if (this.isSaving()) {
      return;
    }

    const formValue =
      this.taskForm.getRawValue();

    const title =
      formValue.title.trim();

    const description =
      formValue.description.trim();

    const category =
      formValue.category.trim();

    if (!title) {
      this.titleControl.setErrors({
        ...this.titleControl.errors,
        required: true,
      });

      this.titleControl.markAsTouched();

      return;
    }

    this.isSaving.set(true);

    const editingTaskId =
      this.editingTaskId();

    if (editingTaskId) {
      this.tasksService
        .updateTask(editingTaskId, {
          title,
          description:
            description || null,
          category:
            category || 'Work',
          status: formValue.status,
        })
        .subscribe({
          next: (updatedTask) => {
            this.tasks.update(
              (tasks) =>
                tasks.map((task) =>
                  task.id ===
                  updatedTask.id
                    ? updatedTask
                    : task,
                ),
            );

            this.isSaving.set(false);
            this.resetForm();
          },

          error: (
            error: HttpErrorResponse,
          ) => {
            this.isSaving.set(false);

            this.formErrorMessage.set(
              this.getErrorMessage(
                error,
                'Unable to update the task. Please try again.',
              ),
            );
          },
        });

      return;
    }

    this.tasksService
      .createTask({
        title,
        description:
          description || undefined,
        category:
          category || 'Work',
      })
      .subscribe({
        next: (createdTask) => {
          this.tasks.update(
            (tasks) => [
              createdTask,
              ...tasks,
            ],
          );

          this.isSaving.set(false);
          this.resetForm();
        },

        error: (
          error: HttpErrorResponse,
        ) => {
          this.isSaving.set(false);

          this.formErrorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to create the task. Please try again.',
            ),
          );
        },
      });
  }

  editTask(task: Task): void {
    if (
      !this.authService.canManageTasks()
    ) {
      return;
    }

    this.editingTaskId.set(task.id);
    this.formErrorMessage.set(null);

    this.taskForm.setValue({
      title: task.title,
      description:
        task.description ?? '',
      category:
        task.category || 'Work',
      status: task.status,
    });

    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  updateStatus(
    task: Task,
    status: TaskStatus,
  ): void {
    if (
      !this.authService.canManageTasks() ||
      task.status === status
    ) {
      return;
    }

    this.errorMessage.set(null);

    const previousStatus =
      task.status;

    /*
     * Optimistically update the task object.
     * This is important because the select and
     * the Kanban column both derive their state
     * from task.status.
     */
    this.tasks.update(
      (tasks) =>
        tasks.map((existingTask) =>
          existingTask.id === task.id
            ? {
                ...existingTask,
                status,
              }
            : existingTask,
        ),
    );

    this.tasksService
      .updateTask(task.id, {
        status,
      })
      .subscribe({
        next: (updatedTask) => {
          this.tasks.update(
            (tasks) =>
              tasks.map((existingTask) =>
                existingTask.id ===
                updatedTask.id
                  ? {
                      ...existingTask,
                      ...updatedTask,
                      status:
                        updatedTask.status ??
                        status,
                    }
                  : existingTask,
              ),
          );
        },

        error: (
          error: HttpErrorResponse,
        ) => {
          this.tasks.update(
            (tasks) =>
              tasks.map((existingTask) =>
                existingTask.id ===
                task.id
                  ? {
                      ...existingTask,
                      status:
                        previousStatus,
                    }
                  : existingTask,
              ),
          );

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to update the task status.',
            ),
          );
        },
      });
  }

  requestDeleteTask(task: Task): void {
    if (
      !this.authService.canManageTasks() ||
      this.deletingTaskId()
    ) {
      return;
    }

    this.deleteConfirmationTask.set(task);
  }

  cancelDelete(): void {
    if (this.deletingTaskId()) {
      return;
    }

    this.deleteConfirmationTask.set(null);
  }

  confirmDelete(): void {
    const task =
      this.deleteConfirmationTask();

    if (
      !task ||
      !this.authService.canManageTasks() ||
      this.deletingTaskId()
    ) {
      return;
    }

    this.errorMessage.set(null);
    this.deletingTaskId.set(task.id);

    this.tasksService
      .deleteTask(task.id)
      .subscribe({
        next: () => {
          this.tasks.update(
            (tasks) =>
              tasks.filter(
                (existingTask) =>
                  existingTask.id !== task.id,
              ),
          );

          if (
            this.editingTaskId() === task.id
          ) {
            this.resetForm();
          }

          this.deletingTaskId.set(null);
          this.deleteConfirmationTask.set(null);
        },

        error: (
          error: HttpErrorResponse,
        ) => {
          this.deletingTaskId.set(null);

          this.errorMessage.set(
            this.getErrorMessage(
              error,
              'Unable to delete the task. Please try again.',
            ),
          );
        },
      });
  }

  onDragStart(
    event: DragEvent,
    task: Task,
  ): void {
    if (
      !this.authService.canManageTasks()
    ) {
      event.preventDefault();
      return;
    }

    this.draggedTaskId.set(task.id);

    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed =
        'move';

      event.dataTransfer.setData(
        'text/plain',
        task.id,
      );
    }
  }

  onDragEnd(): void {
    this.draggedTaskId.set(null);
  }

  onDragOver(
    event: DragEvent,
  ): void {
    if (
      this.authService.canManageTasks()
    ) {
      event.preventDefault();

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect =
          'move';
      }
    }
  }

  onDrop(
    event: DragEvent,
    status: TaskStatus,
  ): void {
    event.preventDefault();

    if (
      !this.authService.canManageTasks()
    ) {
      return;
    }

    const taskId =
      event.dataTransfer?.getData(
        'text/plain',
      ) ||
      this.draggedTaskId();

    this.draggedTaskId.set(null);

    if (!taskId) {
      return;
    }

    const task = this.tasks().find(
      (item) => item.id === taskId,
    );

    if (!task) {
      return;
    }

    if (task.status === status) {
      return;
    }

    this.updateStatus(task, status);
  }

  statusLabel(
    status: TaskStatus,
  ): string {
    switch (status) {
      case 'TODO':
        return 'To do';

      case 'IN_PROGRESS':
        return 'In progress';

      case 'DONE':
        return 'Done';
    }
  }

  statusClasses(
    status: TaskStatus,
  ): string {
    switch (status) {
      case 'TODO':
        return 'bg-slate-100 text-slate-700';

      case 'IN_PROGRESS':
        return 'bg-amber-100 text-amber-800';

      case 'DONE':
        return 'bg-emerald-100 text-emerald-800';
    }
  }

  categoryClasses(
    category: string,
  ): string {
    switch (category) {
      case 'Personal':
        return 'bg-purple-100 text-purple-800';

      case 'Operations':
        return 'bg-cyan-100 text-cyan-800';

      case 'Other':
        return 'bg-slate-100 text-slate-700';

      case 'Work':
      default:
        return 'bg-blue-100 text-blue-800';
    }
  }

  trackTask(
    _index: number,
    task: Task,
  ): string {
    return task.id;
  }

  private resetForm(): void {
    this.editingTaskId.set(null);
    this.formErrorMessage.set(null);

    this.taskForm.reset({
      title: '',
      description: '',
      category: 'Work',
      status: 'TODO',
    });
  }

  private getErrorMessage(
    error: HttpErrorResponse,
    fallback: string,
  ): string {
    if (error.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    if (error.status === 404) {
      return 'The requested task could not be found.';
    }

    if (error.status === 0) {
      return 'Unable to connect to TurboVets. Please make sure the API is running.';
    }

    return fallback;
  }
}