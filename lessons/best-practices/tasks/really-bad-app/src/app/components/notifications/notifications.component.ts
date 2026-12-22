import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-notifications',
  imports: [DatePipe, FormsModule],
  templateUrl: './notifications.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsComponent {
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly notices = toSignal(this.server.getNotices(), {
    initialValue: null,
  });
  protected readonly onlyUnread = signal(false);
  protected readonly sending = signal(false);
  protected readonly lastChecked = signal(new Date());
  protected readonly categories = {
    task: 'Задачи',
    team: 'Команда',
    system: 'Пространство',
  };
  protected readonly visibleNotices = computed(() =>
    (this.notices() ?? [])
      .filter((notice) => !this.onlyUnread() || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
  protected readonly unreadCount = computed(
    () => (this.notices() ?? []).filter((notice) => !notice.read).length,
  );

  constructor() {
    const timer = setInterval(() => this.lastChecked.set(new Date()), 2000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  read(id: number): void {
    this.server
      .markNoticeRead(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  remove(id: number): void {
    this.server
      .deleteNotice(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  send(): void {
    this.sending.set(true);
    this.server
      .sendTestNotice()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.sending.set(false));
  }
}
