import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { TasksService } from '../../tasks/tasks.service';
import { MemberCardComponent } from '../member-card/member-card.component';
import { MemberFilterPipe } from '../member-filter.pipe';
import { MembersService } from '../members.service';

@Component({
  selector: 'app-team-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, MemberCardComponent, MemberFilterPipe],
  templateUrl: './team-page.html',
})
export class TeamPage {
  tasksService = inject(TasksService);
  membersService = inject(MembersService);

  tasks = toSignal(this.tasksService.list());
  workLoads = computed(() =>
    this.tasks()
      ?.filter((t) => t.status !== 'done')
      .reduce((map, item) => {
        const member = item.memberId;
        const memberEstimate = map.get(member) ?? 0;
        return map.set(member, memberEstimate + item.estimate);
      }, new Map<number, number>()),
  );

  members = toSignal(this.membersService.list());

  protected readonly name = signal('');
  protected readonly role = signal('');
  protected readonly saving = signal(false);
  protected readonly reordering = signal(false);
  protected readonly error = signal('');
  protected query = '';

  protected add(): void {
    const name = this.name().trim();
    const role = this.role().trim();
    if (!name || !role || this.saving()) return;

    this.saving.set(true);
    this.error.set('');
    this.membersService
      .add(name, role)
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.name.set('');
          this.role.set('');
        },
        error: () => this.error.set('Не удалось добавить участника'),
      });
  }

  protected reverse(): void {
    this.reordering.set(true);
    this.membersService
      .reverse()
      .pipe(finalize(() => this.reordering.set(false)))
      .subscribe();
  }
}
