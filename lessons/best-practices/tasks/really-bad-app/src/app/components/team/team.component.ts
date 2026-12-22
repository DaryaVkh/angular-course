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
  protected readonly members = toSignal(this.server.getMembers(), {
    initialValue: null,
  });
  protected readonly tasks = toSignal(this.server.getTasks(), {
    initialValue: [],
  });
  protected readonly name = signal('');
  protected readonly role = signal('');
  protected readonly query = signal('');
  protected readonly saving = signal(false);
  protected readonly reordering = signal(false);
  protected readonly visibleMembers = computed(() => {
    const query = this.query().trim().toLowerCase();
    return (this.members() ?? []).filter((member) =>
      `${member.name} ${member.role}`.toLowerCase().includes(query),
    );
  });

  add(): void {
    if (!this.name().trim() || !this.role().trim() || this.saving()) return;
    this.saving.set(true);
    this.server
      .addMember(this.name().trim(), this.role().trim())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.name.set('');
        this.role.set('');
        this.saving.set(false);
      });
  }

  reverse(): void {
    this.reordering.set(true);
    this.server
      .reverseMembers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.reordering.set(false));
  }
}
