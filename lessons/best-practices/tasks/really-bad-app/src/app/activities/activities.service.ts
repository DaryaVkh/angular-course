import { Injectable } from '@angular/core';
import { BehaviorSubject, delay, Observable } from 'rxjs';
import { Activity } from './activities.model';
import { MOCK_ACTIVITY } from './mocks';

@Injectable({
  providedIn: 'root',
})
export class ActivitiesService {
  activity$ = new BehaviorSubject<Activity[]>(structuredClone(MOCK_ACTIVITY));

  private nextActivityId = 4;

  list(): Observable<Activity[]> {
    return this.activity$.pipe(delay(550));
  }

  record(message: string): void {
    const activity: Activity = {
      id: this.nextActivityId++,
      message,
      createdAt: new Date().toISOString(),
    };
    this.activity$.next([activity, ...this.activity$.value]);
  }
}
