import { Routes } from '@angular/router';

import {
  auditGuard,
  authGuard,
} from './core/auth/auth.guard';

export const appRoutes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/login/login').then(
        (module) => module.Login,
      ),
  },
  {
    path: 'tasks',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/tasks/tasks').then(
        (module) => module.Tasks,
      ),
  },
  {
    path: 'audit',
    canActivate: [authGuard],
    canMatch: [auditGuard],
    loadComponent: () =>
      import('./features/audit/audit').then(
        (module) => module.Audit,
      ),
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'tasks',
  },
  {
    path: '**',
    redirectTo: 'tasks',
  },
];