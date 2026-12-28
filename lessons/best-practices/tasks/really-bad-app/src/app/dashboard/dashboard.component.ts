import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { interval } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Activity, Member, STATUS_LABELS, Task } from '../models';
import { MockServerService } from '../core/mock-server.service';
import { TaskCreateComponent } from '../shared/ui/task-create/task-create.component';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, TaskCreateComponent],
  templateUrl: './dashboard.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardComponent implements OnInit {
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  tasks = signal<Task[]>([]);
  members = signal<Member[]>([]);
  activity = signal<Activity[]>([]);
  statuses = STATUS_LABELS;
  now = signal(new Date());
  loading = signal(true);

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
    this.server
      .getActivity()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((activity) => (this.activity.set(activity)));
    interval(1000)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => (this.now.set(new Date())));
  }

  readonly stats = computed(() => {
    return [
      {
        label: 'Всего задач',
        value: this.tasks().length,
        caption: 'в трёх проектах',
        tone: 'violet',
      },
      {
        label: 'В работе',
        value: this.tasks().filter((task) => task.status === 'progress').length,
        caption: 'двигаемся вперёд',
        tone: 'amber',
      },
      {
        label: 'Завершено',
        value: this.tasks().filter((task) => task.status === 'done').length,
        caption: 'можно выдохнуть',
        tone: 'green',
      },
      {
        label: 'Часов в планах',
        value: this.tasks()
          .filter((task) => task.status !== 'done')
          .reduce((total, task) => total + task.estimate, 0),
        caption: 'командной работы',
        tone: 'blue',
      },
    ];
  });

  readonly priorityTasks = computed(() =>
    this.tasks()
      .filter((task) => task.status !== 'done')
      .sort(
        (a, b) =>
          Number(b.priority === 'high') - Number(a.priority === 'high') ||
          b.estimate - a.estimate,
      )
      .slice(0, 5)
  );

  readonly recentActivity = computed(() => this.activity().slice(0, 5));

  memberName(id: number): string {
    return this.members().find((member) => member.id === id)?.name ?? 'Загрузка…';
  }
}
