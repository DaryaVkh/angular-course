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
import { ActivitiesService } from '../activities/activities.service';
import { MembersService } from '../members/members.service';
import { TaskCreateComponent } from '../tasks/components/task-create/task-create.component';
import { STATUS_LABELS } from '../tasks/tasks.model';
import { TasksService } from '../tasks/tasks.service';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink, TaskCreateComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent {
  membersService = inject(MembersService);
  activitiesService = inject(ActivitiesService);
  tasksService = inject(TasksService);

  tasks = toSignal(this.tasksService.list());
  members = toSignal(this.membersService.list());
  activities = toSignal(this.activitiesService.list());
  recentActivities = computed(() => this.activities()?.slice(0, 5));
  memberNames = computed(
    () => new Map(this.members()?.map((member) => [member.id, member.name])),
  );

  statuses = STATUS_LABELS;
  now = toSignal(interval(1000).pipe(map(() => new Date())), {
    initialValue: new Date(),
  });

  stats = computed(() => {
    const tasks = this.tasks();
    if (!tasks) return [];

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
    return this.tasks()
      ?.filter((task) => task.status !== 'done')
      .sort(
        (a, b) =>
          Number(b.priority === 'high') - Number(a.priority === 'high') ||
          b.estimate - a.estimate,
      )
      .slice(0, 5);
  });
}
