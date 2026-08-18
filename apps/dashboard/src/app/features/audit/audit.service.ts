import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { AuditLog } from '../../core/models/audit-log.model';

@Injectable({
  providedIn: 'root',
})
export class AuditService {
  private readonly apiUrl = 'http://localhost:3000/api/audit';

  constructor(private readonly http: HttpClient) {}

  getAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<AuditLog[]>(this.apiUrl);
  }
}