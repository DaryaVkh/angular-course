import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { NotificationsComponent } from './components/notifications/notifications.component';
import { ReportsComponent } from './components/reports/reports.component';
import { SettingsComponent } from './components/settings/settings.component';
import { TasksComponent } from './components/tasks/tasks.component';
import { TeamComponent } from './components/team/team.component';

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
