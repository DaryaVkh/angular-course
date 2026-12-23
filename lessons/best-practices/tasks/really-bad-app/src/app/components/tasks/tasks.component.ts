import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, Task, TaskStatus } from '../../models';
import { TaskFilterPipe } from '../../pipes/task-filter.pipe';
import { MockServerService } from '../../services/mock-server.service';
import { TaskCreateComponent } from '../task-create/task-create.component';
import { TaskRowComponent } from '../task-row/task-row.component';

@Component({
  selector: 'app-tasks',
  imports: [FormsModule, TaskFilterPipe, TaskCreateComponent, TaskRowComponent],
  templateUrl: './tasks.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TasksComponent implements OnInit {
  server = inject(MockServerService);
  tasks: Task[] = [];
  members: Member[] = [];
  query = '';
  status = 'all';
  loading = true;
  busy = false;
  message = '';

  ngOnInit(): void {
    this.server.getTasks().subscribe((tasks) => {
      this.tasks = tasks;
      this.loading = false;
    });
    this.server.getMembers().subscribe((members) => (this.members = members));
  }

  changeStatus(task: Task, status: TaskStatus): void {
    this.server
      .setTaskStatus(task.id, status)
      .subscribe(() => (this.message = 'Статус обновлён'));
  }

  togglePriority(id: number): void {
    this.server.toggleTaskPriority(id).subscribe();
  }

  remove(task: Task): void {
    this.server
      .deleteTask(task.id)
      .subscribe(() => (this.message = 'Задача удалена'));
  }

  reverse(): void {
    this.busy = true;
    this.server.reverseTasks().subscribe(() => (this.busy = false));
  }
}
