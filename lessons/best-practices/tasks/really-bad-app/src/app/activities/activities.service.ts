import { Injectable } from '@angular/core';
import { BehaviorSubject, delay, Observable } from 'rxjs';
import { MOCK_ACTIVITY } from '../mocks';
import { Activity } from '../models';

@Injectable({
  providedIn: 'root',
})
export class ActivitiesService {
  activity$ = new BehaviorSubject<Activity[]>(structuredClone(MOCK_ACTIVITY));

  private nextActivityId = 4;

  getActivity(): Observable<Activity[]> {
    return this.activity$.pipe(delay(550));
  }

  record(message: string): void {
    this.activity$.value.unshift({
      id: this.nextActivityId++,
      message,
      createdAt: new Date().toISOString(),
    });
    this.activity$.next(this.activity$.value);
  }
}
