import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, delay, Observable } from 'rxjs';
import { ActivitiesService } from '../activities/activities.service';
import { ApiService } from '../core/api.service';
import { Member } from './model';
import { MOCK_MEMBERS } from './mocks';

@Injectable({
  providedIn: 'root',
})
export class MembersService {
  api = inject(ApiService);
  activities = inject(ActivitiesService);

  members$ = new BehaviorSubject<Member[]>(structuredClone(MOCK_MEMBERS));

  private nextMemberId = 6;

  list(): Observable<Member[]> {
    return this.members$.pipe(delay(650));
  }

  add(name: string, role: string): Observable<Member> {
    return this.api.respond(() => {
      const member: Member = {
        id: this.nextMemberId++,
        name,
        role,
        capacity: 32,
        active: true,
        color: '#c4cce9',
      };
      this.members$.next([member, ...this.members$.value]);
      this.activities.record(`${name} теперь в команде`);
      return member;
    });
  }

  edit(member: Member): Observable<void> {
    return this.api.respond(() => {
      this.members$.next(
        this.members$.value.map((item) =>
          item.id === member.id ? { ...member } : item,
        ),
      );

      this.activities.record(`Обновлён профиль: ${member.name}`);
    });
  }

  reverse(): Observable<void> {
    return this.api.respond(() => {
      this.members$.next([...this.members$.value].reverse());
    });
  }
}
