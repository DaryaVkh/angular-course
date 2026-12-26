import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { interval, map } from 'rxjs';
import { STATUS_LABELS } from '../../models';
import { MockServerService } from '../../services/mock-server.service';
import { TaskCreateComponent } from '../task-create/task-create.component';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, TaskCreateComponent],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent {
  server = inject(MockServerService);
  tasks = toSignal(this.server.getTasks());
  members = toSignal(this.server.getMembers());
  activity = toSignal(this.server.getActivity());
  statuses = STATUS_LABELS;
  now = toSignal(interval(1000).pipe(map(() => new Date())), {
    initialValue: new Date(),
  });
  loading = computed(
    () => !this.tasks() || !this.members() || !this.activity(),
  );
  recentActivity = computed(() => this.activity()?.slice(0, 5) ?? []);
  stats = computed(() => {
    const tasks = this.tasks() ?? [];
    return [
      {
        label: 'Всего задач',
        value: tasks.length,
        caption: 'в трёх проектах',
        tone: 'violet',
      },
      {
        label: 'В работе',
        value: tasks.filter((task) => task.status === 'progress').length,
        caption: 'двигаемся вперёд',
        tone: 'amber',
      },
      {
        label: 'Завершено',
        value: tasks.filter((task) => task.status === 'done').length,
        caption: 'можно выдохнуть',
        tone: 'green',
      },
      {
        label: 'Часов в планах',
        value: tasks
          .filter((task) => task.status !== 'done')
          .reduce((total, task) => total + task.estimate, 0),
        caption: 'командной работы',
        tone: 'blue',
      },
    ];
  });

  priorityTasks = computed(() => {
    return (this.tasks() ?? [])
      .filter((task) => task.status !== 'done')
      .sort(
        (a, b) =>
          Number(b.priority === 'high') - Number(a.priority === 'high') ||
          b.estimate - a.estimate,
      )
      .slice(0, 5);
  });

  memberName(id: number): string {
    return (
      this.members()?.find((member) => member.id === id)?.name ?? 'Загрузка…'
    );
  }
}
