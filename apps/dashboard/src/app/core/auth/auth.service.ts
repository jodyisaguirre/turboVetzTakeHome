import { HttpClient } from '@angular/common/http';
import {
  Injectable,
  computed,
  signal,
} from '@angular/core';
import { Observable, tap } from 'rxjs';

import {
  AuthUser,
  JwtPayload,
  LoginRequest,
  LoginResponse,
  UserRole,
} from '../models/auth.model';

import { Role } from '@org/data';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly apiUrl =
    'http://localhost:3000/api/auth';

  private readonly tokenKey =
    'turboVetsAccessToken';

  private readonly userSignal =
    signal<AuthUser | null>(
      this.getUserFromStoredToken(),
    );

  readonly currentUser =
    this.userSignal.asReadonly();

  readonly isAuthenticated = computed(
    () => this.currentUser() !== null,
  );

  readonly isOwner = computed(
    () =>
      this.currentUser()?.role === Role.OWNER,
  );

  readonly isAdmin = computed(
    () =>
      this.currentUser()?.role === Role.ADMIN,
  );

  readonly isViewer = computed(
    () =>
      this.currentUser()?.role === Role.VIEWER,
  );

  readonly canManageTasks = computed(
    () =>
      this.isOwner() ||
      this.isAdmin(),
  );

  readonly canViewAudit = computed(
    () =>
      this.isOwner() ||
      this.isAdmin(),
  );

  constructor(
    private readonly http: HttpClient,
  ) {}

  login(
    email: string,
    password: string,
  ): Observable<LoginResponse> {
    const request: LoginRequest = {
      email: email.trim().toLowerCase(),
      password,
    };

    return this.http
      .post<LoginResponse>(
        `${this.apiUrl}/login`,
        request,
      )
      .pipe(
        tap((response) => {
          this.setToken(response.accessToken);
        }),
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.userSignal.set(null);
  }

  getToken(): string | null {
    const token =
      localStorage.getItem(this.tokenKey);

    if (!token) {
      return null;
    }

    if (this.isTokenExpired(token)) {
      this.logout();
      return null;
    }

    return token;
  }

  hasRole(role: UserRole): boolean {
    return (
      this.currentUser()?.role === role
    );
  }

  private setToken(token: string): void {
    const payload =
      this.decodeToken(token);

    if (
      !payload ||
      this.isTokenExpired(token)
    ) {
      this.logout();
      return;
    }

    localStorage.setItem(
      this.tokenKey,
      token,
    );

    this.userSignal.set(
      this.mapPayloadToUser(payload),
    );
  }

  private getUserFromStoredToken():
    AuthUser | null {
    const token =
      localStorage.getItem(this.tokenKey);

    if (!token) {
      return null;
    }

    if (this.isTokenExpired(token)) {
      localStorage.removeItem(
        this.tokenKey,
      );

      return null;
    }

    const payload =
      this.decodeToken(token);

    if (!payload) {
      localStorage.removeItem(
        this.tokenKey,
      );

      return null;
    }

    return this.mapPayloadToUser(
      payload,
    );
  }

  private decodeToken(
    token: string,
  ): JwtPayload | null {
    try {
      const parts = token.split('.');

      if (parts.length !== 3) {
        return null;
      }

      const payload = parts[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

      const normalizedPayload =
        payload.padEnd(
          payload.length +
            ((4 -
              (payload.length % 4)) %
              4),
          '=',
        );

      const decodedPayload =
        decodeURIComponent(
          Array.from(
            atob(normalizedPayload),
          )
            .map(
              (character) =>
                `%${character.charCodeAt(0)
                  .toString(16)
                  .padStart(2, '0')}`,
            )
            .join(''),
        );

      return JSON.parse(
        decodedPayload,
      ) as JwtPayload;
    } catch {
      return null;
    }
  }

  private isTokenExpired(
    token: string,
  ): boolean {
    const payload =
      this.decodeToken(token);

    if (!payload?.exp) {
      return true;
    }

    const currentTimeInSeconds =
      Math.floor(Date.now() / 1000);

    return (
      payload.exp <=
      currentTimeInSeconds
    );
  }

  private mapPayloadToUser(
    payload: JwtPayload,
  ): AuthUser {
    return {
      id: payload.sub,
      email: payload.email,
      role: payload.role,
      organizationId:
        payload.organizationId,
    };
  }
}