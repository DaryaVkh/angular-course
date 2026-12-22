import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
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
  private readonly destroyRef = inject(DestroyRef);
  protected readonly tasks = toSignal(this.server.getTasks(), {
    initialValue: null,
  });
  protected readonly members = toSignal(this.server.getMembers(), {
    initialValue: [],
  });
  protected readonly activity = toSignal(this.server.getActivity(), {
    initialValue: [],
  });
  protected readonly statuses = STATUS_LABELS;
  protected readonly now = signal(new Date());

  constructor() {
    const timer = setInterval(() => this.now.set(new Date()), 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }

  protected readonly stats = computed(() => {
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

  protected readonly priorityTasks = computed(() =>
    (this.tasks() ?? [])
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

  memberName(id: number): string {
    return (
      this.members().find((member) => member.id === id)?.name ?? 'Загрузка…'
    );
  }
}
