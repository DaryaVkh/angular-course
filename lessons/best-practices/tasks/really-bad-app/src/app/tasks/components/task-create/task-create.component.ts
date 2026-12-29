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
import { Member } from '../../../members/model';
import { TaskDraftService } from '../../task-draft.service';
import { TasksService } from '../../tasks.service';

@Component({
  selector: 'app-task-create',
  changeDetection: ChangeDetectionStrategy.OnPush,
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
          [disabled]="saving()"
          required
          maxlength="160" />
      </label>
      <label>
        Исполнитель
        <select
          name="memberId"
          [(ngModel)]="draft.memberId"
          [disabled]="saving()">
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
})
export class TaskCreateComponent {
  destroyRef = inject(DestroyRef);

  readonly members = input.required<Member[]>();
  readonly created = output();

  protected readonly draft = inject(TaskDraftService);
  private readonly tasksService = inject(TasksService);

  protected readonly saving = signal(false);
  protected readonly message = signal('');

  protected create(): void {
    const title = this.draft.title().trim();
    if (!title || this.saving() || !this.members().length) return;

    this.saving.set(true);
    this.message.set('');
    this.tasksService
      .add(title, this.draft.memberId())
      .pipe(
        finalize(() => this.saving.set(false)),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.draft.title.set('');
          this.message.set('Задача добавлена');
          this.created.emit();
        },
        error: () => this.message.set('Не удалось добавить задачу'),
      });
  }
}
