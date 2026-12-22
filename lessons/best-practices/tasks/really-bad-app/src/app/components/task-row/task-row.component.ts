import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Member,
  PRIORITY_LABELS,
  Priority,
  Task,
  TaskStatus,
} from '../../models';

@Component({
  selector: 'app-task-row',
  imports: [FormsModule],
  templateUrl: './task-row.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskRowComponent {
  readonly task = input.required<Task>();
  readonly members = input.required<Member[]>();
  readonly statusChanged = output<TaskStatus>();
  readonly priorityChanged = output<Priority>();
  readonly removed = output<void>();
  protected readonly priorities = PRIORITY_LABELS;
  protected readonly expanded = signal(false);
  protected readonly note = signal('');
  protected readonly memberName = computed(
    () =>
      this.members().find((member) => member.id === this.task().memberId)
        ?.name ?? '—',
  );

  togglePriority(): void {
    this.priorityChanged.emit(
      this.task().priority === 'high' ? 'normal' : 'high',
    );
  }
}
