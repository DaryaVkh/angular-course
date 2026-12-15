import { Component, inject, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskDraftService } from '../../task-draft.service';
import { Member } from '../../../members/model';
import { TasksService } from '../../tasks.service';

@Component({
  selector: 'app-task-create',
  imports: [FormsModule],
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
        [disabled]="saving || !draft.title.trim() || !members().length">
        {{ saving ? 'Добавляем…' : '+ Добавить' }}
      </button>
    </form>
    @if (message) {
      <p class="feedback" role="status">{{ message }}</p>
    }
  `,
})
export class TaskCreateComponent {
  members = input.required<Member[]>();
  created = output();

  draft = inject(TaskDraftService);
  tasksService = inject(TasksService);

  saving = false;
  message = '';

  create(): void {
    if (!this.draft.title.trim() || this.saving || !this.members().length)
      return;
    this.saving = true;
    this.tasksService
      .add(this.draft.title.trim(), this.draft.memberId)
      .subscribe(() => {
        this.draft.title = '';
        this.saving = false;
        this.message = 'Задача добавлена';
        this.created.emit();
      });
  }
}
