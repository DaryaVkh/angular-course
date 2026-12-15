import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, defer, delay, map, Observable, timer } from 'rxjs';
import { MOCK_NOTICES, MOCK_PREFERENCES } from '../mocks';
import { Notice, Preferences } from '../models';
import { ActivitiesService } from '../activities/activities.service';

@Injectable({ providedIn: 'root' })
export class MockServerService {
  activities = inject(ActivitiesService);

  notices$ = new BehaviorSubject<Notice[]>(structuredClone(MOCK_NOTICES));
  preferences$ = new BehaviorSubject<Preferences>(
    structuredClone(MOCK_PREFERENCES),
  );

  private nextNoticeId = 6;

  getNotices(): Observable<Notice[]> {
    return this.notices$.pipe(delay(450));
  }

  getPreferences(): Observable<Preferences> {
    return this.preferences$.pipe(delay(350));
  }

  markNoticeRead(id: number): Observable<void> {
    return this.respond(() => {
      const notice = this.notices$.value.find((item) => item.id === id);
      if (notice) notice.read = true;
      this.notices$.next(this.notices$.value);
    });
  }

  deleteNotice(id: number): Observable<void> {
    return this.respond(() => {
      this.notices$.next(
        this.notices$.value.filter((notice) => notice.id !== id),
      );
    });
  }

  sendTestNotice(): Observable<void> {
    return this.respond(() => {
      this.notices$.value.unshift({
        id: this.nextNoticeId++,
        message: 'Вы получили новое тестовое уведомление',
        category: 'system',
        read: false,
        createdAt: new Date().toISOString(),
      });
      this.notices$.next(this.notices$.value);
    });
  }

  savePreferences(preferences: Preferences): Observable<Preferences> {
    return this.respond(() => {
      this.preferences$.next(preferences);
      this.activities.record('Настройки рабочего пространства сохранены');
      return preferences;
    });
  }

  private respond<T>(operation: () => T): Observable<T> {
    return defer(() => timer(600).pipe(map(() => operation())));
  }
}
