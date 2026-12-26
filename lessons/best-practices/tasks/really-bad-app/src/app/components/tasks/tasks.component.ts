import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Priority, Task, TaskStatus } from '../../models';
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
  destroyRef = inject(DestroyRef);
  tasks = toSignal(this.server.getTasks());
  members = toSignal(this.server.getMembers());
  query = '';
  status = 'all';
  loading = computed(() => !this.tasks() || !this.members());
  busy = signal(false);
  message = signal('');

  changeStatus(task: Task, status: TaskStatus): void {
    this.server
      .setTaskStatus(task.id, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.message.set('Статус обновлён'));
  }

  changePriority(task: Task, priority: Priority): void {
    this.server
      .setTaskPriority(task.id, priority)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  remove(task: Task): void {
    this.server
      .deleteTask(task.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.message.set('Задача удалена'));
  }

  reverse(): void {
    this.busy.set(true);
    this.server
      .reverseTasks()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.busy.set(false)),
      )
      .subscribe();
  }
}
