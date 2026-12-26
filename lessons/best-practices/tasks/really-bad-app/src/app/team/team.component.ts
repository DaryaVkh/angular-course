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
import { MemberCardComponent } from './member-card/member-card.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-team',
  imports: [FormsModule, MemberCardComponent],
  templateUrl: './team.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TeamComponent implements OnInit {
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly members = signal<Member[]>([]);
  readonly tasks = signal<Task[]>([]);
  readonly name = signal('');
  readonly role = signal('');
  readonly query = signal('');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly reordering = signal(false);

  ngOnInit(): void {
    this.server.getMembers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((members) => {
        this.members.set(members);
        this.loading.set(false);
      });
    this.server.getTasks()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tasks) => (this.tasks.set(tasks)));
  }

  readonly visibleMembers = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.members().filter((member) =>
      `${member.name} ${member.role}`.toLowerCase().includes(q),
    );
  });

  add(): void {
    if (!this.name().trim() || !this.role().trim() || this.saving()) return;
    this.saving.set(true);
    this.server.addMember(this.name().trim(), this.role().trim())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.name.set('');
          this.role.set('');
          this.saving.set(false);
        },
        error: () => this.saving.set(false),
      });
  }

  reverse(): void {
    this.reordering.set(true);
    this.server.reverseMembers()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.reordering.set(false);
        },
        error: () => this.reordering.set(false),
      });
  }
}
