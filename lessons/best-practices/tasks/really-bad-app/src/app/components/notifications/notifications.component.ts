import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { interval, map } from 'rxjs';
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
  readonly notices = toSignal(this.server.getNotices());
  readonly onlyUnread = signal(false);
  readonly sending = signal(false);
  readonly lastChecked = toSignal(interval(2000).pipe(map(() => new Date())), {
    initialValue: new Date(),
  });
  categories = { task: 'Задачи', team: 'Команда', system: 'Пространство' };

  readonly visibleNotices = computed(() =>
    (this.notices() ?? [])
      .filter((notice) => !this.onlyUnread() || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
  readonly unreadCount = computed(
    () => this.notices()?.filter((notice) => !notice.read).length ?? 0,
  );
  read(notice: Notice): void {
    this.server.markNoticeRead(notice.id).subscribe(() => {});
  }

  remove(notice: Notice): void {
    this.server.deleteNotice(notice.id).subscribe(() => {});
  }

  send(): void {
    this.sending.set(true);
    this.server.sendTestNotice().subscribe(() => this.sending.set(false));
  }
}
