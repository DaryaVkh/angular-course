import type { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard/dashboard.component').then((m) => m.DashboardComponent),
    title: 'Обзор — Бюро',
  },
  {
    path: 'tasks',
    loadComponent: () =>
      import('./tasks/components/tasks-page/tasks-page').then((m) => m.TasksPage),
    title: 'Задачи — Бюро',
  },
  {
    path: 'team',
    loadComponent: () =>
      import('./members/team-page/team-page').then((m) => m.TeamPage),
    title: 'Команда — Бюро',
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./reports/components/reports-page/reports-page').then(
        (m) => m.ReportsPage,
      ),
    title: 'Отчёты — Бюро',
  },
  {
    path: 'notifications',
    loadComponent: () =>
      import('./notices/notifications/notifications.component').then(
        (m) => m.NotificationsComponent,
      ),
    title: 'Уведомления — Бюро',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./preferences/settings/settings.component').then(
        (m) => m.SettingsComponent,
      ),
    title: 'Настройки — Бюро',
  },
  { path: '**', redirectTo: 'dashboard' },
];
