import { AsyncPipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MembersService } from '../../../members/members.service';
import { TaskFilterPipe } from '../../task-filter.pipe';
import { Priority, Task, TaskStatus } from '../../tasks.model';
import { TasksService } from '../../tasks.service';
import { TaskCreateComponent } from '../task-create/task-create.component';
import { TaskRowComponent } from '../task-row/task-row.component';

@Component({
  selector: 'app-tasks-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    TaskFilterPipe,
    TaskCreateComponent,
    TaskRowComponent,
    AsyncPipe,
  ],
  templateUrl: './tasks-page.html',
})
export class TasksPage {
  tasksService = inject(TasksService);
  membersService = inject(MembersService);

  tasks$ = this.tasksService.list();

  members = toSignal(this.membersService.list(), { initialValue: [] });
  memberNames = computed(
    () => new Map(this.members().map((member) => [member.id, member.name])),
  );

  query = '';
  status = 'all';
  readonly busy = signal(false);
  readonly message = signal('');

  changeStatus(task: Task, status: TaskStatus): void {
    this.tasksService
      .setTaskStatus(task.id, status)
      .subscribe(() => this.message.set('Статус обновлён'));
  }

  changePriority(task: Task, priority: Priority): void {
    this.tasksService
      .setTaskPriority(task.id, priority)
      .subscribe(() => this.message.set('Приоритет обновлён'));
  }

  remove(task: Task): void {
    this.tasksService
      .deleteTask(task.id)
      .subscribe(() => this.message.set('Задача удалена'));
  }

  reverse(): void {
    this.busy.set(true);
    this.tasksService
      .reverseTasks()
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe();
  }
}
