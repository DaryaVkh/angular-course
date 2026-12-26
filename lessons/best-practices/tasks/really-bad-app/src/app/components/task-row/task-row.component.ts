import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  Member,
  Priority,
  PRIORITY_LABELS,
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
  @Input({ required: true }) task!: Task;
  @Input() members: Member[] = [];
  @Output() statusChanged = new EventEmitter<TaskStatus>();
  @Output() priorityChanged = new EventEmitter<Priority>();
  @Output() removed = new EventEmitter<void>();
  priorities = PRIORITY_LABELS;
  expanded = false;
  note = '';

  memberName(): string {
    return (
      this.members.find((member) => member.id === this.task.memberId)?.name ??
      '—'
    );
  }

  togglePriority(): void {
    this.priorityChanged.emit(
      this.task.priority === 'high' ? 'normal' : 'high',
    );
  }
}
