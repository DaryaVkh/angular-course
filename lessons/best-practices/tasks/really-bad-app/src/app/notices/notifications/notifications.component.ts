import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize, interval, map } from 'rxjs';
import { NoticesService } from '../notices.service';
import { UnreadCountPipe } from '../unread-count.pipe';
import { VisibleNoticesPipe } from '../visible-notices.pipe';

@Component({
  selector: 'app-notifications',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, FormsModule, VisibleNoticesPipe, UnreadCountPipe],
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent {
  private readonly noticesService = inject(NoticesService);

  protected readonly notices = toSignal(this.noticesService.list());
  protected readonly onlyUnread = signal(false);
  protected readonly sending = signal(false);
  protected readonly lastChecked = toSignal(
    interval(2000).pipe(map(() => new Date())),
    {
      initialValue: new Date(),
    },
  );

  protected readonly categories = {
    task: { label: 'Задачи', icon: '☑' },
    team: { label: 'Команда', icon: '♧' },
    system: { label: 'Пространство', icon: '◇' },
  };

  protected read(id: number): void {
    this.noticesService.markNoticeRead(id).subscribe();
  }

  protected remove(id: number): void {
    this.noticesService.delete(id).subscribe();
  }

  protected send(): void {
    if (this.sending()) return;

    this.sending.set(true);
    this.noticesService
      .sendTest()
      .pipe(finalize(() => this.sending.set(false)))
      .subscribe();
  }
}
