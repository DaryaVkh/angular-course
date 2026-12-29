import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { NotificationsComponent } from './notices/notifications/notifications.component';
import { ReportsPage } from './reports/components/reports-page/reports-page';
import { SettingsComponent } from './preferences/settings/settings.component';
import { TeamPage } from './members/team-page/team-page';
import { TasksPage } from './tasks/components/tasks-page/tasks-page';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, title: 'Обзор — Бюро' },
  { path: 'tasks', component: TasksPage, title: 'Задачи — Бюро' },
  { path: 'team', component: TeamPage, title: 'Команда — Бюро' },
  { path: 'reports', component: ReportsPage, title: 'Отчёты — Бюро' },
  {
    path: 'notifications',
    component: NotificationsComponent,
    title: 'Уведомления — Бюро',
  },
  { path: 'settings', component: SettingsComponent, title: 'Настройки — Бюро' },
  { path: '**', redirectTo: 'dashboard' },
];
