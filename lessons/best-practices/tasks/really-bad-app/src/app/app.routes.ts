import { Routes } from '@angular/router';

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
      import('./tasks/tasks.component').then((m) => m.TasksComponent),
    title: 'Задачи — Бюро',
  },
  {
    path: 'team',
    loadComponent: () =>
      import('./team/team.component').then((m) => m.TeamComponent),
    title: 'Команда — Бюро',
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('./reports/reports.component').then((m) => m.ReportsComponent),
    title: 'Отчёты — Бюро',
  },
  {
    path: 'notifications',
    loadComponent: () =>
      import('./notifications/notifications.component').then((m) => m.NotificationsComponent),
    title: 'Уведомления — Бюро',
  },
  {
    path: 'settings',
    loadComponent: () =>
      import('./settings/settings.component').then((m) => m.SettingsComponent),
    title: 'Настройки — Бюро',
  },
  { path: '**', redirectTo: 'dashboard' },
];
