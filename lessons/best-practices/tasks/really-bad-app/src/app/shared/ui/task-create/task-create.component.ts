import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member } from '../../../models';
import { MockServerService } from '../../../core/mock-server.service';
import { TaskDraftService } from './task-draft.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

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
          [(ngModel)]="draft.title"
          required
          maxlength="160" />
      </label>
      <label>
        Исполнитель
        <select name="memberId" [(ngModel)]="draft.memberId">
          @for (member of members(); track member.id) {
            <option [ngValue]="member.id">{{ member.name }}</option>
          }
        </select>
      </label>
      <button
        class="button primary"
        type="submit"
        [disabled]="saving() || !draft.title.trim() || !members().length">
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
  private readonly destroyRef = inject(DestroyRef);

  draft = inject(TaskDraftService);
  server = inject(MockServerService);

  saving = signal(false);
  message = signal('');

  create(): void {
    if (!this.draft.title.trim() || this.saving() || !this.members().length) return;
    this.saving.set(true);
    this.server
      .addTask(this.draft.title.trim(), this.draft.memberId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.draft.title = '';
          this.saving.set(false);
          this.message.set('Задача добавлена');
          this.created.emit();
        },
        error: () => this.saving.set(false),
      });
  }
}
