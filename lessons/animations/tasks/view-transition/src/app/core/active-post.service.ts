import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ActivePostService {
  activeId = signal<string | null>(null);
}
