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
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly noticesState = toSignal(this.server.getNotices());
  protected readonly loading = computed(
    () => this.noticesState() === undefined,
  );
  private readonly notices = computed(() => this.noticesState() ?? []);
  protected readonly onlyUnread = signal(false);
  protected readonly sending = signal(false);
  protected readonly lastChecked = toSignal(
    interval(2000).pipe(map(() => new Date())),
    { initialValue: new Date() },
  );
  protected readonly categories = {
    task: 'Задачи',
    team: 'Команда',
    system: 'Пространство',
  };

  protected readonly visibleNotices = computed(() =>
    this.notices()
      .filter((notice) => !this.onlyUnread() || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  protected readonly unreadCount = computed(
    () => this.notices().filter((notice) => !notice.read).length,
  );

  protected read(notice: Notice): void {
    this.server
      .markNoticeRead(notice.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected remove(notice: Notice): void {
    this.server
      .deleteNotice(notice.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  protected send(): void {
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
