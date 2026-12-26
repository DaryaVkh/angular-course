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
import { finalize, interval, map } from 'rxjs';
import { Notice } from '../../models';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-notifications',
  imports: [DatePipe, FormsModule],
  templateUrl: './notifications.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsComponent {
  server = inject(MockServerService);
  destroyRef = inject(DestroyRef);
  notices = toSignal(this.server.getNotices());
  onlyUnread = signal(false);
  loading = computed(() => !this.notices());
  sending = signal(false);
  lastChecked = toSignal(interval(2000).pipe(map(() => new Date())), {
    initialValue: new Date(),
  });
  categories = { task: 'Задачи', team: 'Команда', system: 'Пространство' };
  visibleNotices = computed(() =>
    (this.notices() ?? [])
      .filter((notice) => !this.onlyUnread() || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
  unreadCount = computed(
    () => (this.notices() ?? []).filter((notice) => !notice.read).length,
  );

  read(notice: Notice): void {
    this.server
      .markNoticeRead(notice.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  remove(notice: Notice): void {
    this.server
      .deleteNotice(notice.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  send(): void {
    if (this.sending()) return;
    this.sending.set(true);
    this.server
      .sendTestNotice()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.sending.set(false)),
      )
      .subscribe();
  }
}
