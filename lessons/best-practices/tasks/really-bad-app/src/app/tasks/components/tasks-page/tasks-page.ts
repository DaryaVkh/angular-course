import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskFilterPipe } from '../../task-filter.pipe';
import { Priority, Task, TaskStatus } from '../../tasks.model';
import { TasksService } from '../../tasks.service';
import { TaskCreateComponent } from '../task-create/task-create.component';
import { TaskRowComponent } from '../task-row/task-row.component';
import { AsyncPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { MembersService } from '../../../members/members.service';

@Component({
  selector: 'app-tasks-page',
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
  busy = false;
  message = '';

  changeStatus(task: Task, status: TaskStatus): void {
    this.tasksService
      .setTaskStatus(task.id, status)
      .subscribe(() => (this.message = 'Статус обновлён'));
  }

  changePriority(task: Task, priority: Priority): void {
    this.tasksService
      .setTaskPriority(task.id, priority)
      .subscribe(() => (this.message = 'Приоритет обновлён'));
  }

  remove(task: Task): void {
    this.tasksService
      .deleteTask(task.id)
      .subscribe(() => (this.message = 'Задача удалена'));
  }

  reverse(): void {
    this.busy = true;
    this.tasksService.reverseTasks().subscribe(() => (this.busy = false));
  }
}
