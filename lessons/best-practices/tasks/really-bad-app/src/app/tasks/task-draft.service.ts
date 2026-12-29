import { Injectable, signal } from '@angular/core';

@Injectable()
export class TaskDraftService {
  title = signal('');
  memberId = signal(1);
}
