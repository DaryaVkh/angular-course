import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Member } from '../../models';
import { MockServerService } from '../../services/mock-server.service';
import { TaskDraftService } from '../../services/task-draft.service';

@Component({
  selector: 'app-task-create',
  imports: [FormsModule],
  providers: [TaskDraftService],
  template: `
    <form class="inline-form" (ngSubmit)="create()">
      <label class="grow">
        Новая задача
        <input
          name="title"
          placeholder="Что нужно сделать?"
          [ngModel]="draft.title()"
          (ngModelChange)="draft.title.set($event)"
          required
          maxlength="160" />
      </label>
      <label>
        Исполнитель
        <select
          name="memberId"
          [ngModel]="draft.memberId()"
          (ngModelChange)="draft.memberId.set($event)">
          @for (member of members(); track member.id) {
            <option [ngValue]="member.id">{{ member.name }}</option>
          }
        </select>
      </label>
      <button
        class="button primary"
        type="submit"
        [disabled]="saving() || !draft.title().trim() || !members().length">
        {{ saving() ? 'Добавляем…' : '+ Добавить' }}
      </button>
    </form>
    @if (message()) {
      <p class="feedback" role="status">{{ message() }}</p>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TaskCreateComponent {
  readonly members = input.required<Member[]>();
  readonly created = output<void>();

  protected readonly draft = inject(TaskDraftService);
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly saving = signal(false);
  protected readonly message = signal('');

  protected create(): void {
    const title = this.draft.title().trim();
    if (!title || this.saving() || !this.members().length) return;
    this.saving.set(true);
    this.server
      .addTask(title, this.draft.memberId())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe(() => {
        this.draft.title.set('');
        this.message.set('Задача добавлена');
        this.created.emit();
      });
  }
}
