import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PRIORITY_LABELS, Task, TaskStatus } from '../../models';

@Component({
  selector: 'app-task-row',
  imports: [FormsModule],
  templateUrl: './task-row.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TaskRowComponent {
  @Input({ required: true }) task!: Task;
  @Input({ required: true }) memberName!: string;
  @Output() statusChanged = new EventEmitter<TaskStatus>();
  @Output() priorityToggled = new EventEmitter<void>();
  @Output() removed = new EventEmitter<void>();
  priorities = PRIORITY_LABELS;
  expanded = false;
  note = '';
}
