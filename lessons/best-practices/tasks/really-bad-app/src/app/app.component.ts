import {
  Component,
  inject,
  OnInit,
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { MockServerService } from './services/mock-server.service';
import { NoticesService } from './notices/notices.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
})
export class AppComponent implements OnInit {
  server = inject(MockServerService);
  noticesService = inject(NoticesService)

  router = inject(Router);
  teamName = '';
  displayName = '';
  unreadCount = 0;
  currentPage = 'Обзор';
  links = [
    { path: '/dashboard', label: 'Обзор', icon: '◫' },
    { path: '/tasks', label: 'Задачи', icon: '☑' },
    { path: '/team', label: 'Команда', icon: '♧' },
    { path: '/reports', label: 'Отчёты', icon: '▥' },
    { path: '/notifications', label: 'Уведомления', icon: '◇' },
    { path: '/settings', label: 'Настройки', icon: '⚙' },
  ];

  ngOnInit(): void {
    this.server.getPreferences().subscribe((preferences) => {
      this.teamName = preferences.teamName;
      this.displayName = preferences.displayName;
    });
    this.noticesService.getNotices().subscribe((notices) => {
      this.unreadCount = notices.filter((notice) => !notice.read).length;
    });
    this.router.events.subscribe((event) => {
      if (event instanceof NavigationEnd) {
        this.currentPage =
          this.links.find((link) =>
            event.urlAfterRedirects.startsWith(link.path),
          )?.label ?? 'Обзор';
      }
    });
  }
}
