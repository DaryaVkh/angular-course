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
import { map } from 'rxjs';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-reports',
  imports: [FormsModule],
  templateUrl: './reports.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class ReportsComponent {
  server = inject(MockServerService);

  readonly tasks = toSignal(this.server.getTasks());
  readonly members = toSignal(this.server.getMembers());
  readonly weeks = signal(4);
  private readonly preferredHours = toSignal(
    this.server
      .getPreferences()
      .pipe(map((preferences) => preferences.weeklyHours)),
    { initialValue: 32 },
  );
  readonly weeklyHours = linkedSignal(this.preferredHours);
  readonly plannedCapacity = computed(() => this.weeks() * this.weeklyHours());

  readonly rows = computed(() => {
    const rows = new Map(
      (this.members() ?? []).map(({ id, name }) => [
        id,
        { id, name, done: 0, total: 0, hours: 0 },
      ]),
    );
    for (const task of this.tasks() ?? []) {
      const row = rows.get(task.memberId);
      if (!row) continue;
      row.total++;
      row.hours += task.estimate;
      if (task.status === 'done') row.done++;
    }
    return Array.from(rows.values(), (row) => ({
      ...row,
      completion: row.total ? Math.round((row.done / row.total) * 100) : 0,
    })).sort((a, b) => b.hours - a.hours);
  });
  readonly totalHours = computed(() =>
    this.rows().reduce((total, row) => total + row.hours, 0),
  );
  readonly projects = computed(() => {
    const projects = new Map<
      string,
      { name: string; total: number; done: number }
    >();
    for (const task of this.tasks() ?? []) {
      const project = projects.get(task.project) ?? {
        name: task.project,
        total: 0,
        done: 0,
      };
      project.total++;
      if (task.status === 'done') project.done++;
      projects.set(task.project, project);
    }
    return Array.from(projects.values(), (project) => ({
      ...project,
      progress: Math.round((project.done / project.total) * 100),
    }));
  });
}
