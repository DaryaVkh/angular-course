import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { interval } from 'rxjs';
import { Activity, Member, STATUS_LABELS, Task } from '../../models';
import { MockServerService } from '../../services/mock-server.service';
import { TaskCreateComponent } from '../task-create/task-create.component';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, TaskCreateComponent],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class DashboardComponent {
  server = inject(MockServerService);
  tasks: Task[] = [];
  members: Member[] = [];
  activity: Activity[] = [];
  statuses = STATUS_LABELS;
  now = new Date();
  loading = true;

  constructor() {
    this.server
      .getTasks()
      .pipe(takeUntilDestroyed())
      .subscribe((tasks) => {
        this.tasks = tasks;
        this.loading = false;
      });
    this.server
      .getMembers()
      .pipe(takeUntilDestroyed())
      .subscribe((members) => (this.members = members));
    this.server
      .getActivity()
      .pipe(takeUntilDestroyed())
      .subscribe((activity) => (this.activity = activity));
    interval(1000)
      .pipe(takeUntilDestroyed())
      .subscribe(() => (this.now = new Date()));
  }

  getStats(): {
    label: string;
    value: number;
    caption: string;
    tone: string;
  }[] {
    return [
      {
        label: 'Всего задач',
        value: this.tasks.length,
        caption: 'в трёх проектах',
        tone: 'violet',
      },
      {
        label: 'В работе',
        value: this.tasks.filter((task) => task.status === 'progress').length,
        caption: 'двигаемся вперёд',
        tone: 'amber',
      },
      {
        label: 'Завершено',
        value: this.tasks.filter((task) => task.status === 'done').length,
        caption: 'можно выдохнуть',
        tone: 'green',
      },
      {
        label: 'Часов в планах',
        value: this.tasks
          .filter((task) => task.status !== 'done')
          .reduce((total, task) => total + task.estimate, 0),
        caption: 'командной работы',
        tone: 'blue',
      },
    ];
  }

  getPriorityTasks(): Task[] {
    return this.tasks
      .filter((task) => task.status !== 'done')
      .sort(
        (a, b) =>
          Number(b.priority === 'high') - Number(a.priority === 'high') ||
          b.estimate - a.estimate,
      )
      .slice(0, 5);
  }

  memberName(id: number): string {
    return this.members.find((member) => member.id === id)?.name ?? 'Загрузка…';
  }
}
