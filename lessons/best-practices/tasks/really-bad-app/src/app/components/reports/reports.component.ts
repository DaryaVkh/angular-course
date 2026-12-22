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
  protected readonly tasks = toSignal(this.server.getTasks(), {
    initialValue: null,
  });
  protected readonly members = toSignal(this.server.getMembers(), {
    initialValue: null,
  });
  protected readonly preferences = toSignal(this.server.getPreferences(), {
    initialValue: null,
  });
  protected readonly weeks = signal(4);
  protected readonly weeklyHours = linkedSignal(
    () => this.preferences()?.weeklyHours ?? 32,
  );
  protected readonly plannedCapacity = computed(
    () => this.weeks() * this.weeklyHours(),
  );

  protected readonly rows = computed(() =>
    (this.members() ?? [])
      .map((member) => {
        const tasks = (this.tasks() ?? [])
          .filter((task) => task.memberId === member.id)
          .sort((a, b) => b.estimate - a.estimate);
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
      .sort((a, b) => b.hours - a.hours),
  );

  protected readonly totalHours = computed(() =>
    this.rows().reduce((total, row) => total + row.hours, 0),
  );

  protected readonly projects = computed(() =>
    [...new Set((this.tasks() ?? []).map((task) => task.project))].map(
      (name) => {
        const tasks = (this.tasks() ?? []).filter(
          (task) => task.project === name,
        );
        const done = tasks.filter((task) => task.status === 'done').length;
        return {
          name,
          total: tasks.length,
          done,
          progress: Math.round((done / tasks.length) * 100),
        };
      },
    ),
  );
}
