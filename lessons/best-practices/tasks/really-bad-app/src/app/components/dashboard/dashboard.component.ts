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
  private readonly server = inject(MockServerService);

  private readonly tasksState = toSignal(this.server.getTasks());
  protected readonly loading = computed(() => this.tasksState() === undefined);
  protected readonly tasks = computed(() => this.tasksState() ?? []);
  protected readonly members = toSignal(this.server.getMembers(), {
    initialValue: [],
  });
  private readonly activity = toSignal(this.server.getActivity(), {
    initialValue: [],
  });
  protected readonly now = toSignal(
    interval(1000).pipe(map(() => new Date())),
    { initialValue: new Date() },
  );

  protected readonly statuses = STATUS_LABELS;

  protected readonly stats = computed(() => {
    const tasks = this.tasks();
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

  protected readonly priorityTasks = computed(() =>
    this.tasks()
      .filter((task) => task.status !== 'done')
      .sort(
        (a, b) =>
          Number(b.priority === 'high') - Number(a.priority === 'high') ||
          b.estimate - a.estimate,
      )
      .slice(0, 5),
  );

  protected readonly recentActivity = computed(() =>
    this.activity().slice(0, 5),
  );

  protected readonly memberNames = computed(
    () => new Map(this.members().map((member) => [member.id, member.name])),
  );
}
