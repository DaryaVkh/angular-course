import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, PRIORITY_LABELS, Task, TaskStatus } from '../../models';

@Component({
  selector: 'app-task-row',
  imports: [FormsModule],
  templateUrl: './task-row.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskRowComponent {
  readonly task = input.required<Task>();
  readonly members = input<Member[]>([]);
  readonly statusChanged = output<TaskStatus>();
  readonly removed = output<void>();
  readonly priorityChanged = output<Task['priority']>();
  readonly priorities = PRIORITY_LABELS;
  readonly expanded = signal(false);
  readonly note = signal('');

  memberName = computed(() =>
    this.members().find((member) => member.id === this.task().memberId)?.name ??
    '—'
  );

  togglePriority(): void {
    const order: Task['priority'][] = ['low', 'normal', 'high'];
    const current = this.task().priority;
    const next = order[(order.indexOf(current) + 1) % order.length];
    this.priorityChanged.emit(next);
  }
}
