import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { TasksComponent } from './tasks/tasks.component';
import { TeamComponent } from './team/team.component';
import { ReportsComponent } from './reports/reports.component';
import { NotificationsComponent } from './notifications/notifications.component';
import { SettingsComponent } from './settings/settings.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, title: 'Обзор — Бюро' },
  { path: 'tasks', component: TasksComponent, title: 'Задачи — Бюро' },
  { path: 'team', component: TeamComponent, title: 'Команда — Бюро' },
  { path: 'reports', component: ReportsComponent, title: 'Отчёты — Бюро' },
  {
    path: 'notifications',
    component: NotificationsComponent,
    title: 'Уведомления — Бюро',
  },
  { path: 'settings', component: SettingsComponent, title: 'Настройки — Бюро' },
  { path: '**', redirectTo: 'dashboard' },
];
