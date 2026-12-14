import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-reports',
  imports: [FormsModule],
  templateUrl: './reports.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent {
  private readonly server = inject(MockServerService);

  private readonly tasksState = toSignal(this.server.getTasks());
  protected readonly loading = computed(() => this.tasksState() === undefined);
  private readonly tasks = computed(() => this.tasksState() ?? []);
  private readonly members = toSignal(this.server.getMembers(), {
    initialValue: [],
  });
  private readonly preferences = toSignal(this.server.getPreferences());

  protected readonly weeks = signal(4);
  protected readonly weeklyHours = linkedSignal(
    () => this.preferences()?.weeklyHours ?? 32,
  );
  protected readonly plannedCapacity = computed(
    () => this.weeks() * this.weeklyHours(),
  );

  protected readonly rows = computed(() => {
    const tasks = this.tasks();
    return this.members()
      .map((member) => {
        const memberTasks = tasks.filter((task) => task.memberId === member.id);
        const done = memberTasks.filter(
          (task) => task.status === 'done',
        ).length;
        return {
          id: member.id,
          name: member.name,
          done,
          total: memberTasks.length,
          hours: memberTasks.reduce((total, task) => total + task.estimate, 0),
          completion: memberTasks.length
            ? Math.round((done / memberTasks.length) * 100)
            : 0,
        };
      })
      .sort((a, b) => b.hours - a.hours);
  });

  protected readonly totalHours = computed(() =>
    this.rows().reduce((total, row) => total + row.hours, 0),
  );

  protected readonly projects = computed(() => {
    const tasks = this.tasks();
    return [...new Set(tasks.map((task) => task.project))].map((name) => {
      const projectTasks = tasks.filter((task) => task.project === name);
      const done = projectTasks.filter((task) => task.status === 'done').length;
      return {
        name,
        total: projectTasks.length,
        done,
        progress: Math.round((done / projectTasks.length) * 100),
      };
    });
  });
}
