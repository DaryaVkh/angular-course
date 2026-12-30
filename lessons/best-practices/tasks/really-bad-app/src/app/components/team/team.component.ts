import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MockServerService } from '../../services/mock-server.service';
import { MemberCardComponent } from '../member-card/member-card.component';

@Component({
  selector: 'app-team',
  imports: [FormsModule, MemberCardComponent],
  templateUrl: './team.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamComponent {
  server = inject(MockServerService);
  readonly members = toSignal(this.server.getMembers());
  private readonly tasks = toSignal(this.server.getTasks(), {
    initialValue: [],
  });
  readonly workload = computed(() => {
    const hours = new Map<number, number>();
    for (const task of this.tasks()) {
      if (task.status !== 'done')
        hours.set(
          task.memberId,
          (hours.get(task.memberId) ?? 0) + task.estimate,
        );
    }
    return hours;
  });
  name = '';
  role = '';
  readonly query = signal('');
  readonly saving = signal(false);
  readonly reordering = signal(false);

  readonly visibleMembers = computed(() => {
    const search = this.query().trim().toLowerCase();
    return (this.members() ?? []).filter((member) =>
      `${member.name} ${member.role}`.toLowerCase().includes(search),
    );
  });

  add(): void {
    if (!this.name.trim() || !this.role.trim() || this.saving()) return;
    this.saving.set(true);
    this.server.addMember(this.name.trim(), this.role.trim()).subscribe(() => {
      this.name = '';
      this.role = '';
      this.saving.set(false);
    });
  }

  reverse(): void {
    this.reordering.set(true);
    this.server.reverseMembers().subscribe(() => this.reordering.set(false));
  }
}
