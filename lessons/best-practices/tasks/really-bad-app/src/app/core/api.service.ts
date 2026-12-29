import { Injectable } from '@angular/core';
import { defer, map, Observable, timer } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  respond<T>(operation: () => T): Observable<T> {
    return defer(() => timer(600).pipe(map(() => operation())));
  }
}
