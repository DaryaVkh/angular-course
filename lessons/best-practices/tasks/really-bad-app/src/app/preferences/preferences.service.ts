import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, delay, Observable } from 'rxjs';
import { ActivitiesService } from '../activities/activities.service';
import { MOCK_PREFERENCES } from './mocks';
import { Preferences } from './preferences.model';
import { ApiService } from '../core/api.service';

@Injectable({ providedIn: 'root' })
export class PreferencesService {
  api = inject(ApiService);
  activities = inject(ActivitiesService);

  preferences$ = new BehaviorSubject<Preferences>(
    structuredClone(MOCK_PREFERENCES),
  );

  getPreferences(): Observable<Preferences> {
    return this.preferences$.pipe(delay(350));
  }

  savePreferences(preferences: Preferences): Observable<Preferences> {
    return this.api.respond(() => {
      this.preferences$.next(preferences);
      this.activities.record('Настройки рабочего пространства сохранены');
      return preferences;
    });
  }
}
