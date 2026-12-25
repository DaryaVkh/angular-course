import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { Task } from '../task.model';
import { TimeAgoPipe } from '../time-ago-pipe';

@Component({
  selector: 'app-task-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TimeAgoPipe],
  template: `
    <label>
      <input
        type="checkbox"
        [checked]="task().done"
        (change)="toggled.emit(task().id)"
      />
      <span [class.done]="task().done">{{ task().title }}</span>
      <small>{{ task().createdAt | timeAgo }}</small>
    </label>
  `,
  styles: `
    label {
      display: flex;
      align-items: baseline;
      gap: 0.5rem;
      padding: 0.4rem 0;
    }

    .done {
      text-decoration: line-through;
    }

    small {
      color: #555;
    }
  `,
})
export class TaskItem {
  readonly task = input.required<Task>();
  readonly toggled = output<number>();
}
