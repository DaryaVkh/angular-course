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
import { NoticesService } from './notices/notices.service';
import { PreferencesService } from './preferences/preferences.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly links = [
    { path: '/dashboard', label: 'Обзор', icon: '◫' },
    { path: '/tasks', label: 'Задачи', icon: '☑' },
    { path: '/team', label: 'Команда', icon: '♧' },
    { path: '/reports', label: 'Отчёты', icon: '▥' },
    { path: '/notifications', label: 'Уведомления', icon: '◇' },
    { path: '/settings', label: 'Настройки', icon: '⚙' },
  ];

  protected readonly preferences = toSignal(
    inject(PreferencesService).getPreferences(),
  );

  private readonly notices = toSignal(inject(NoticesService).list(), {
    initialValue: [],
  });

  protected readonly unreadCount = computed(
    () => this.notices().filter((notice) => !notice.read).length,
  );

  protected readonly currentPage = toSignal(
    inject(Router).events.pipe(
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
