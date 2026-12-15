import { AsyncPipe, DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { interval } from 'rxjs';
import { MockServerService } from '../../services/mock-server.service';
import { Notice } from '../model';
import { NoticesService } from '../notices.service';
import { UnreadCountPipe } from '../unread-count.pipe';
import { VisibleNoticesPipe } from '../visible-notices.pipe';

@Component({
  selector: 'app-notifications',
  imports: [
    DatePipe,
    FormsModule,
    AsyncPipe,
    VisibleNoticesPipe,
    UnreadCountPipe,
  ],
  templateUrl: './notifications.component.html',
})
export class NotificationsComponent implements OnInit {
  server = inject(MockServerService);
  noticesService = inject(NoticesService);

  notices$ = this.noticesService.getNotices();

  onlyUnread = false;
  sending = false;
  lastChecked = new Date();
  categories = { task: 'Задачи', team: 'Команда', system: 'Пространство' };

  ngOnInit(): void {
    interval(2000).subscribe(() => (this.lastChecked = new Date()));
  }

  read(notice: Notice): void {
    this.noticesService.markNoticeRead(notice.id).subscribe(() => {});
  }

  remove(notice: Notice): void {
    this.noticesService.deleteNotice(notice.id).subscribe(() => {});
  }

  send(): void {
    this.sending = true;
    this.noticesService
      .sendTestNotice()
      .subscribe(() => (this.sending = false));
  }
}
