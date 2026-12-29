import {
  ChangeDetectionStrategy,
  Component,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Priority, PRIORITY_LABELS, Task, TaskStatus } from '../../tasks.model';

@Component({
  selector: 'app-task-row',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: './task-row.component.html',
})
export class TaskRowComponent {
  task = input.required<Task>();
  memberName = input.required<string>();

  statusChanged = output<TaskStatus>();
  priorityChanged = output<Priority>();
  removed = output();

  priority = linkedSignal(() => this.task().priority);

  priorityLabels = PRIORITY_LABELS;
  expanded = false;
  note = '';

  togglePriority(): void {
    this.priority.update(() =>
      this.priority() === 'high' ? 'normal' : 'high',
    );
    this.priorityChanged.emit(this.priority());
  }
}
