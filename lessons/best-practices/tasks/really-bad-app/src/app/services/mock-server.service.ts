import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, defer, delay, map, Observable, timer } from 'rxjs';
import { MOCK_PREFERENCES } from '../mocks';
import { Preferences } from '../models';
import { ActivitiesService } from '../activities/activities.service';

@Injectable({ providedIn: 'root' })
export class MockServerService {
  activities = inject(ActivitiesService);

  preferences$ = new BehaviorSubject<Preferences>(
    structuredClone(MOCK_PREFERENCES),
  );

  getPreferences(): Observable<Preferences> {
    return this.preferences$.pipe(delay(350));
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
