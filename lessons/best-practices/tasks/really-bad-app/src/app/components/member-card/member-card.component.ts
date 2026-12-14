import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Member, Task } from '../../models';
import { WorkloadPipe } from '../../pipes/workload.pipe';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule, WorkloadPipe],
  templateUrl: './member-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberCardComponent {
  readonly member = input.required<Member>();
  readonly tasks = input<Task[]>([]);

  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly editing = signal(false);
  protected readonly editName = signal('');
  protected readonly editRole = signal('');
  protected readonly note = signal('');
  protected readonly saving = signal(false);
  protected readonly message = signal('');

  protected toggleEditing(): void {
    const next = !this.editing();
    if (next) {
      this.editName.set(this.member().name);
      this.editRole.set(this.member().role);
      this.message.set('');
    }
    this.editing.set(next);
  }

  protected save(): void {
    const name = this.editName().trim();
    const role = this.editRole().trim();
    if (!name || !role || this.saving()) return;
    this.saving.set(true);
    this.server
      .saveMember({ ...this.member(), name, role })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe(() => {
        this.editing.set(false);
        this.message.set('Профиль сохранён');
      });
  }
}
