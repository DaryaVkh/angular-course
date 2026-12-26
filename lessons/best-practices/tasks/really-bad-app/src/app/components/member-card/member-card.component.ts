import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Input,
  inject,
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
  @Input({ required: true }) member!: Member;
  @Input() tasks: Task[] = [];
  server = inject(MockServerService);
  editing = false;
  note = '';
  destroyRef = inject(DestroyRef);
  editName = '';
  editRole = '';
  saving = signal(false);
  message = signal('');

  toggleEditing(): void {
    if (!this.editing) {
      this.editName = this.member.name;
      this.editRole = this.member.role;
    }
    this.editing = !this.editing;
  }

  save(): void {
    if (!this.editName.trim() || !this.editRole.trim() || this.saving()) return;
    this.saving.set(true);
    this.server
      .saveMember({
        ...this.member,
        name: this.editName.trim(),
        role: this.editRole.trim(),
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe(() => {
        this.editing = false;
        this.message.set('Профиль сохранён');
      });
  }
}
