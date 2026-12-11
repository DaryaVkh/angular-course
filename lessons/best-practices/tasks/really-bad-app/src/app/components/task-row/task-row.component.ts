import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, PRIORITY_LABELS, Task, TaskStatus } from '../../models';

@Component({
  selector: 'app-task-row',
  imports: [FormsModule],
  templateUrl: './task-row.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TaskRowComponent {
  @Input({ required: true }) task!: Task;
  @Input() members: Member[] = [];
  @Output() statusChanged = new EventEmitter<TaskStatus>();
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
    this.task.priority = this.task.priority === 'high' ? 'normal' : 'high';
  }
}
