import { DatePipe } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { interval } from 'rxjs';
import { Activity } from '../../models';
import { Member } from '../../members/model';
import { MembersService } from '../../members/members.service';
import { STATUS_LABELS, Task } from '../../tasks/tasks.model';
import { ActivitiesService } from '../../activities/activities.service';
import { TasksService } from '../../tasks/tasks.service';
import { TaskCreateComponent } from '../../tasks/components/task-create/task-create.component';

@Component({
  selector: 'app-dashboard',
  imports: [DatePipe, RouterLink, TaskCreateComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  membersService = inject(MembersService);
  activitiesService = inject(ActivitiesService);
  tasksService = inject(TasksService);

  tasks: Task[] = [];
  members: Member[] = [];
  activity: Activity[] = [];
  statuses = STATUS_LABELS;
  now = new Date();
  loading = true;

  ngOnInit(): void {
    this.tasksService.list().subscribe((tasks) => {
      this.tasks = tasks;
      this.loading = false;
    });

    this.membersService.list().subscribe((members) => (this.members = members));

    this.activitiesService
      .getActivity()
      .subscribe((activity) => (this.activity = activity));
    interval(1000).subscribe(() => (this.now = new Date()));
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
