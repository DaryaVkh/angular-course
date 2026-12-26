import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, Task } from '../../models';
import { WorkloadPipe } from './workload.pipe';
import { MockServerService } from '../../core/mock-server.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule, WorkloadPipe],
  templateUrl: './member-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberCardComponent {
  readonly member = input.required<Member>();
  readonly tasks = input<Task[]>([]);
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  readonly editing = signal(false);
  readonly note = signal('');
  readonly saving = signal(false);
  readonly message = signal('');

  readonly editName = signal('');
  readonly editRole = signal('');

  startEdit(): void {
    this.editName.set(this.member().name);
    this.editRole.set(this.member().role);
    this.editing.set(true);
  }

  cancelEdit(): void {
    this.editing.set(false);
  }

  save(): void {
    const name = this.editName().trim();
    const role = this.editRole().trim();
    if (!name || !role || this.saving())
      return;
    this.saving.set(true);
    this.server.saveMember({ ...this.member(), name, role })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.editing.set(false);
          this.message.set('Профиль сохранён');
        },
        error: () => this.saving.set(false),
      });
  }
}
