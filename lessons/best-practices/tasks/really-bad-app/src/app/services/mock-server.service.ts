import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, defer, delay, map, Observable, timer } from 'rxjs';
import { MOCK_MEMBERS, MOCK_NOTICES, MOCK_PREFERENCES } from '../mocks';
import { Member, Notice, Preferences } from '../models';
import { ActivitiesService } from '../activities/activities.service';

@Injectable({ providedIn: 'root' })
export class MockServerService {
  activities = inject(ActivitiesService);

  members$ = new BehaviorSubject<Member[]>(structuredClone(MOCK_MEMBERS));
  notices$ = new BehaviorSubject<Notice[]>(structuredClone(MOCK_NOTICES));
  preferences$ = new BehaviorSubject<Preferences>(
    structuredClone(MOCK_PREFERENCES),
  );

  private nextMemberId = 6;
  private nextNoticeId = 6;

  getMembers(): Observable<Member[]> {
    return this.members$.pipe(delay(650));
  }

  getNotices(): Observable<Notice[]> {
    return this.notices$.pipe(delay(450));
  }

  getPreferences(): Observable<Preferences> {
    return this.preferences$.pipe(delay(350));
  }

  addMember(name: string, role: string): Observable<Member> {
    return this.respond(() => {
      const member: Member = {
        id: this.nextMemberId++,
        name,
        role,
        capacity: 32,
        active: true,
        color: '#c4cce9',
      };
      this.members$.value.unshift(member);
      this.members$.next(this.members$.value);
      this.activities.record(`${name} теперь в команде`);
      return member;
    });
  }

  saveMember(member: Member): Observable<void> {
    return this.respond(() => {
      const index = this.members$.value.findIndex(
        (item) => item.id === member.id,
      );
      if (index >= 0) this.members$.value[index] = member;
      this.members$.next(this.members$.value);
      this.activities.record(`Обновлён профиль: ${member.name}`);
    });
  }

  reverseMembers(): Observable<void> {
    return this.respond(() => {
      this.members$.value.reverse();
      this.members$.next(this.members$.value);
    });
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
