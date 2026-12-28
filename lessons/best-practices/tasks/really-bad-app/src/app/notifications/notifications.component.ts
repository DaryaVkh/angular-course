import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Notice } from '../models';
import { MockServerService } from '../core/mock-server.service';

@Component({
  selector: 'app-notifications',
  imports: [DatePipe, FormsModule],
  templateUrl: './notifications.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotificationsComponent implements OnInit {
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  notices = signal<Notice[]>([]);
  onlyUnread = signal(false);
  loading = signal(true);
  sending = signal(false);
  lastChecked = signal(new Date());
  categories = { task: 'Задачи', team: 'Команда', system: 'Пространство' };

  ngOnInit(): void {
    this.server.getNotices()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((notices) => {
        this.notices.set(notices);
        this.loading.set(false);
      });
    interval(2000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => (this.lastChecked.set(new Date())));
  }

  readonly visibleNotices = computed(() => {
    const onlyUnread = this.onlyUnread();
    return this.notices()
      .filter((notice) => !onlyUnread || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  readonly unreadCount = computed(
    () => this.notices().filter((notice) => !notice.read).length,
  );

  read(notice: Notice): void {
    this.server.markNoticeRead(notice.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  remove(notice: Notice): void {
    this.server.deleteNotice(notice.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  send(): void {
    this.sending.set(true);
    this.server.sendTestNotice()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
      next: () => this.sending.set(false),
      error: () => this.sending.set(false),
    });
  }
}
