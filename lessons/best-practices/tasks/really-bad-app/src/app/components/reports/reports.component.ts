import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-reports',
  imports: [FormsModule],
  templateUrl: './reports.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  server = inject(MockServerService);
  tasks = toSignal(this.server.getTasks());
  members = toSignal(this.server.getMembers());
  weeks = signal(4);
  weeklyHours = signal(32);
  plannedCapacity = computed(() => this.weeks() * this.weeklyHours());
  loading = computed(() => !this.tasks() || !this.members());

  constructor() {
    this.server
      .getPreferences()
      .pipe(takeUntilDestroyed())
      .subscribe((preferences) =>
        this.weeklyHours.set(preferences.weeklyHours),
      );
  }

  rows = computed(() => {
    return (this.members() ?? [])
      .map((member) => {
        const tasks = (this.tasks() ?? []).filter(
          (task) => task.memberId === member.id,
        );
        const done = tasks.filter((task) => task.status === 'done').length;
        return {
          id: member.id,
          name: member.name,
          done,
          total: tasks.length,
          hours: tasks.reduce((total, task) => total + task.estimate, 0),
          completion: tasks.length
            ? Math.round((done / tasks.length) * 100)
            : 0,
        };
      })
      .sort((a, b) => b.hours - a.hours);
  });

  totalHours = computed(() =>
    this.rows().reduce((total, row) => total + row.hours, 0),
  );

  projects = computed(() => {
    const allTasks = this.tasks() ?? [];
    return [...new Set(allTasks.map((task) => task.project))].map((name) => {
      const tasks = allTasks.filter((task) => task.project === name);
      const done = tasks.filter((task) => task.status === 'done').length;
      return {
        name,
        total: tasks.length,
        done,
        progress: Math.round((done / tasks.length) * 100),
      };
    });
  });
}
