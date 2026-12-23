import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { interval } from 'rxjs';
import { Notice } from '../../models';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-notifications',
  imports: [DatePipe, FormsModule],
  templateUrl: './notifications.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class NotificationsComponent {
  server = inject(MockServerService);
  notices: Notice[] = [];
  onlyUnread = false;
  loading = true;
  sending = false;
  lastChecked = new Date();
  categories = { task: 'Задачи', team: 'Команда', system: 'Пространство' };

  constructor() {
    this.server
      .getNotices()
      .pipe(takeUntilDestroyed())
      .subscribe((notices) => {
        this.notices = notices;
        this.loading = false;
      });
    interval(2000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => (this.lastChecked = new Date()));
  }

  getVisibleNotices(): Notice[] {
    return this.notices
      .filter((notice) => !this.onlyUnread || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  getUnreadCount(): number {
    return this.notices.filter((notice) => !notice.read).length;
  }

  read(notice: Notice): void {
    this.server.markNoticeRead(notice.id).subscribe(() => {});
  }

  remove(notice: Notice): void {
    this.server.deleteNotice(notice.id).subscribe(() => {});
  }

  send(): void {
    this.sending = true;
    this.server.sendTestNotice().subscribe(() => (this.sending = false));
  }
}
