import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, Task } from '../models';
import { MockServerService } from '../core/mock-server.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-reports',
  imports: [FormsModule],
  templateUrl: './reports.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportsComponent implements OnInit {
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  tasks = signal<Task[]>([]);
  members = signal<Member[]>([]);
  weeks = signal(4);
  weeklyHours = signal(32);
  loading = signal(true);

  readonly plannedCapacity = computed(() => this.weeks() * this.weeklyHours());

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
      .getPreferences()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((preferences) =>
        this.weeklyHours.set(preferences.weeklyHours),
      );
  }

  readonly rows = computed(() => {
    return this.members()
      .map((member) => {
        const tasks = this.tasks()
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
      .sort((a, b) => b.hours - a.hours);
  });

  readonly totalHours = computed(() =>
    this.rows().reduce((total, row) => total + row.hours, 0),
  );

  readonly projects = computed(() => {
    return [...new Set(this.tasks().map((task) => task.project))].map((name) => {
      const tasks = this.tasks().filter((task) => task.project === name);
      const done = tasks.filter((task) => task.status === 'done').length;
      return {
        name,
        total: tasks.length,
        done,
        progress: tasks.length
          ? Math.round((done / tasks.length) * 100)
          : 0,
      };
    });
  });
}
