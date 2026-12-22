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
  readonly tasks = input.required<Task[]>();
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly editing = signal(false);
  protected readonly draftName = signal('');
  protected readonly draftRole = signal('');
  protected readonly note = signal('');
  protected readonly saving = signal(false);
  protected readonly message = signal('');

  toggleEditor(): void {
    if (!this.editing()) {
      this.draftName.set(this.member().name);
      this.draftRole.set(this.member().role);
    }
    this.editing.update((editing) => !editing);
  }

  save(): void {
    if (!this.draftName().trim() || !this.draftRole().trim() || this.saving())
      return;
    this.saving.set(true);
    this.server
      .saveMember({
        ...this.member(),
        name: this.draftName().trim(),
        role: this.draftRole().trim(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.saving.set(false);
        this.editing.set(false);
        this.message.set('Профиль сохранён');
      });
  }
}
