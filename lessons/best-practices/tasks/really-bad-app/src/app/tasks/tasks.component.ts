import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, Task, TaskStatus } from '../models';
import { TaskFilterPipe } from './task-filter.pipe';
import { TaskCreateComponent } from '../shared/ui/task-create/task-create.component';
import { TaskRowComponent } from './task-row/task-row.component';
import { MockServerService } from '../core/mock-server.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule, TaskFilterPipe, TaskCreateComponent, TaskRowComponent],
  templateUrl: './tasks.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TasksComponent implements OnInit {
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly tasks = signal<Task[]>([]);
  readonly members = signal<Member[]>([]);
  readonly query = signal('');
  readonly status = signal('all');
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly message = signal('');

  ngOnInit(): void {
    this.server.getTasks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tasks) => {
        this.tasks.set(tasks);
        this.loading.set(false);
      });
    this.server.getMembers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((members) => (this.members.set(members)));
  }

  changeStatus(task: Task, status: TaskStatus): void {
    this.server
      .setTaskStatus(task.id, status)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => (this.message.set('Статус обновлён')));
  }

  remove(task: Task): void {
    this.server
      .deleteTask(task.id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => (this.message.set('Задача удалена')));
  }

  reverse(): void {
    this.busy.set(true);
    this.server.reverseTasks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => (this.busy.set(false)));
  }

  changePriority(task: Task, priority: Task['priority']): void {
    this.server
      .setTaskPriority(task.id, priority)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.message.set('Приоритет обновлён'));
  }
}
