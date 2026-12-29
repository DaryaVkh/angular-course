import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { MembersService } from '../members/members.service';
import { PreferencesService } from '../preferences/preferences.service';
import { TasksService } from '../tasks/tasks.service';
import { MemberRow, Project } from './reports.model';

@Injectable()
export class ReportsService {
  private readonly members = toSignal(inject(MembersService).list());
  private readonly tasks = toSignal(inject(TasksService).list());
  private readonly preferences = toSignal(
    inject(PreferencesService).getPreferences(),
  );

  readonly loading = computed(
    () => !this.members() || !this.tasks() || !this.preferences(),
  );
  readonly weeklyHours = computed(() => this.preferences()?.weeklyHours ?? 32);

  readonly memberRows = computed(() => {
    const rows = new Map<number, MemberRow>();
    for (const { id, name } of this.members() ?? []) {
      rows.set(id, { id, name, total: 0, done: 0, hours: 0 });
    }

    for (const task of this.tasks() ?? []) {
      const row = rows.get(task.memberId);
      if (!row) continue;

      row.total++;
      row.hours += task.estimate;
      if (task.status === 'done') row.done++;
    }

    return [...rows.values()].sort((a, b) => b.hours - a.hours);
  });

  readonly totalHours = computed(() =>
    this.memberRows().reduce((total, row) => total + row.hours, 0),
  );

  readonly projects = computed(() => {
    const projects = new Map<string, Project>();
    for (const task of this.tasks() ?? []) {
      let project = projects.get(task.project);
      if (!project) {
        project = { name: task.project, total: 0, done: 0 };
        projects.set(task.project, project);
      }

      project.total++;
      if (task.status === 'done') project.done++;
    }

    return [...projects.values()];
  });
}
