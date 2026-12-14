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
  private readonly server = inject(MockServerService);
  private readonly router = inject(Router);

  protected readonly links = [
    { path: '/dashboard', label: 'Обзор', icon: '◫' },
    { path: '/tasks', label: 'Задачи', icon: '☑' },
    { path: '/team', label: 'Команда', icon: '♧' },
    { path: '/reports', label: 'Отчёты', icon: '▥' },
    { path: '/notifications', label: 'Уведомления', icon: '◇' },
    { path: '/settings', label: 'Настройки', icon: '⚙' },
  ];

  private readonly preferences = toSignal(this.server.getPreferences());
  private readonly notices = toSignal(this.server.getNotices(), {
    initialValue: [],
  });
  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  protected readonly teamName = computed(
    () => this.preferences()?.teamName ?? '',
  );
  protected readonly displayName = computed(
    () => this.preferences()?.displayName ?? '',
  );
  protected readonly unreadCount = computed(
    () => this.notices().filter((notice) => !notice.read).length,
  );
  protected readonly currentPage = computed(
    () =>
      this.links.find((link) => this.currentUrl().startsWith(link.path))
        ?.label ?? 'Обзор',
  );
}
