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
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly membersState = toSignal(this.server.getMembers());
  protected readonly loading = computed(
    () => this.membersState() === undefined,
  );
  protected readonly members = computed(() => this.membersState() ?? []);
  protected readonly tasks = toSignal(this.server.getTasks(), {
    initialValue: [],
  });

  protected readonly name = signal('');
  protected readonly role = signal('');
  protected readonly query = signal('');
  protected readonly saving = signal(false);
  protected readonly reordering = signal(false);

  protected readonly filteredMembers = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.members().filter((member) =>
      `${member.name} ${member.role}`.toLowerCase().includes(query),
    );
  });

  protected add(): void {
    const name = this.name().trim();
    const role = this.role().trim();
    if (!name || !role || this.saving()) return;
    this.saving.set(true);
    this.server
      .addMember(name, role)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe(() => {
        this.name.set('');
        this.role.set('');
      });
  }

  protected reverse(): void {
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
