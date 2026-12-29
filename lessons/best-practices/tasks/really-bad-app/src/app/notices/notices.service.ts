import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, delay, Observable } from 'rxjs';
import { ApiService } from '../core/api.service';
import { MOCK_NOTICES } from './mocks';
import { Notice } from './model';

@Injectable({
  providedIn: 'root',
})
export class NoticesService {
  api = inject(ApiService);

  notices$ = new BehaviorSubject<Notice[]>(structuredClone(MOCK_NOTICES));

  private nextNoticeId = 6;

  list(): Observable<Notice[]> {
    return this.notices$.pipe(delay(450));
  }

  markNoticeRead(id: number): Observable<void> {
    return this.api.respond(() => {
      this.notices$.next(
        this.notices$.value.map((item) =>
          item.id === id ? { ...item, read: true } : item,
        ),
      );
    });
  }

  delete(id: number): Observable<void> {
    return this.api.respond(() => {
      this.notices$.next(
        this.notices$.value.filter((notice) => notice.id !== id),
      );
    });
  }

  sendTest(): Observable<void> {
    return this.api.respond(() => {
      const testNotice: Notice = {
        id: this.nextNoticeId++,
        message: 'Вы получили новое тестовое уведомление',
        category: 'system',
        read: false,
        createdAt: new Date().toISOString(),
      };

      this.notices$.next([testNotice, ...this.notices$.value]);
    });
  }
}
