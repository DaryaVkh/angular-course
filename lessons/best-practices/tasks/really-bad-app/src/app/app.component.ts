import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import {
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { MockServerService } from './core/mock-server.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent implements OnInit {
  server = inject(MockServerService);
  router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly teamName = signal('');
  readonly displayName = signal('');
  readonly unreadCount = signal(0);
  readonly currentPage = signal('Обзор');
  readonly links = [
    { path: '/dashboard', label: 'Обзор', icon: '◫' },
    { path: '/tasks', label: 'Задачи', icon: '☑' },
    { path: '/team', label: 'Команда', icon: '♧' },
    { path: '/reports', label: 'Отчёты', icon: '▥' },
    { path: '/notifications', label: 'Уведомления', icon: '◇' },
    { path: '/settings', label: 'Настройки', icon: '⚙' },
  ];

  ngOnInit(): void {
    this.server.getPreferences()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((preferences) => {
        this.teamName.set(preferences.teamName);
        this.displayName.set(preferences.displayName);
      });
    this.server.getNotices()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((notices) => {
        this.unreadCount.set(notices.filter((notice) => !notice.read).length);
      });
    this.router.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((event) => {
        if (event instanceof NavigationEnd) {
          this.currentPage.set(
            this.links.find((link) =>
              event.urlAfterRedirects.startsWith(link.path),
            )?.label ?? 'Обзор',
          );
        }
      });
  }
}
