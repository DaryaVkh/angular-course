import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Task, TaskStatus } from '../../models';
import { TaskFilterPipe } from '../../pipes/task-filter.pipe';
import { MockServerService } from '../../services/mock-server.service';
import { TaskCreateComponent } from '../task-create/task-create.component';
import { TaskRowComponent } from '../task-row/task-row.component';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule, TaskFilterPipe, TaskCreateComponent, TaskRowComponent],
  templateUrl: './tasks.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksComponent {
  server = inject(MockServerService);
  readonly tasks = toSignal(this.server.getTasks());
  readonly members = toSignal(this.server.getMembers(), { initialValue: [] });
  readonly memberNames = computed(
    () => new Map(this.members().map((member) => [member.id, member.name])),
  );
  query = '';
  status = 'all';
  readonly busy = signal(false);
  readonly message = signal('');

  changeStatus(task: Task, status: TaskStatus): void {
    this.server
      .setTaskStatus(task.id, status)
      .subscribe(() => this.message.set('Статус обновлён'));
  }

  togglePriority(id: number): void {
    this.server.toggleTaskPriority(id).subscribe();
  }

  remove(task: Task): void {
    this.server
      .deleteTask(task.id)
      .subscribe(() => this.message.set('Задача удалена'));
  }

  reverse(): void {
    this.busy.set(true);
    this.server.reverseTasks().subscribe(() => this.busy.set(false));
  }
}
