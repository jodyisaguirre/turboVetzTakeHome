import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, signal } from '@angular/core';

import {
  AuditAction,
  AuditLog,
} from '../../core/models/audit-log.model';
import { AuditService } from './audit.service';

@Component({
  selector: 'app-audit',
  imports: [DatePipe],
  templateUrl: './audit.html',
  styleUrl: './audit.css',
})
export class Audit implements OnInit {
  readonly auditLogs = signal<AuditLog[]>([]);
  readonly isLoading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  constructor(
    private readonly auditService: AuditService,
  ) {}

  ngOnInit(): void {
    this.loadAuditLogs();
  }

  loadAuditLogs(): void {
    this.isLoading.set(true);
    this.errorMessage.set(null);

    this.auditService.getAuditLogs().subscribe({
      next: (auditLogs) => {
        this.auditLogs.set(auditLogs);
        this.isLoading.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading.set(false);

        if (error.status === 403) {
          this.errorMessage.set(
            'You do not have permission to view the audit log.',
          );
          return;
        }

        if (error.status === 0) {
          this.errorMessage.set(
            'Unable to connect to TurboVets. Please make sure the API is running.',
          );
          return;
        }

        this.errorMessage.set(
          'Unable to load the audit log. Please try again.',
        );
      },
    });
  }

  actionLabel(action: AuditAction): string {
    switch (action) {
      case 'CREATE':
        return 'Created';

      case 'UPDATE':
        return 'Updated';

      case 'DELETE':
        return 'Deleted';
    }
  }

  actionClasses(action: AuditAction): string {
    switch (action) {
      case 'CREATE':
        return 'bg-emerald-100 text-emerald-800';

      case 'UPDATE':
        return 'bg-blue-100 text-blue-800';

      case 'DELETE':
        return 'bg-red-100 text-red-700';
    }
  }

  actionIndicatorClasses(action: AuditAction): string {
    switch (action) {
      case 'CREATE':
        return 'bg-emerald-500';

      case 'UPDATE':
        return 'bg-blue-500';

      case 'DELETE':
        return 'bg-red-500';
    }
  }
}