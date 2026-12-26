import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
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
  destroyRef = inject(DestroyRef);
  members = toSignal(this.server.getMembers());
  tasks = toSignal(this.server.getTasks());
  name = '';
  role = '';
  query = signal('');
  loading = computed(() => !this.members() || !this.tasks());
  saving = signal(false);
  reordering = signal(false);
  filteredMembers = computed(() => {
    const query = this.query().trim().toLowerCase();
    return (this.members() ?? []).filter((member) =>
      `${member.name} ${member.role}`.toLowerCase().includes(query),
    );
  });

  add(): void {
    if (!this.name.trim() || !this.role.trim() || this.saving()) return;
    this.saving.set(true);
    this.server
      .addMember(this.name.trim(), this.role.trim())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe(() => {
        this.name = '';
        this.role = '';
      });
  }

  reverse(): void {
    this.reordering.set(true);
    this.server
      .reverseMembers()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.reordering.set(false)),
      )
      .subscribe();
  }
}
