import { Injectable, signal } from '@angular/core';

@Injectable()
export class TaskDraftService {
  readonly title = signal('');
  readonly memberId = signal(1);
}
