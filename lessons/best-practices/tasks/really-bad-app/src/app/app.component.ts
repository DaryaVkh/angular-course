import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter, map } from 'rxjs';
import { MockServerService } from './services/mock-server.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  server = inject(MockServerService);
  router = inject(Router);
  preferences = toSignal(this.server.getPreferences());
  notices = toSignal(this.server.getNotices(), { initialValue: [] });
  unreadCount = computed(
    () => this.notices().filter((notice) => !notice.read).length,
  );
  links = [
    { path: '/dashboard', label: 'Обзор', icon: '◫' },
    { path: '/tasks', label: 'Задачи', icon: '☑' },
    { path: '/team', label: 'Команда', icon: '♧' },
    { path: '/reports', label: 'Отчёты', icon: '▥' },
    { path: '/notifications', label: 'Уведомления', icon: '◇' },
    { path: '/settings', label: 'Настройки', icon: '⚙' },
  ];
  currentPage = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      map(
        (event) =>
          this.links.find((link) =>
            event.urlAfterRedirects.startsWith(link.path),
          )?.label ?? 'Обзор',
      ),
    ),
    { initialValue: 'Обзор' },
  );
}
