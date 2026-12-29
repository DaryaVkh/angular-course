import {
  ChangeDetectionStrategy,
  Component,
  inject,
  input,
  OnInit,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { MembersService } from '../members.service';
import { Member } from '../model';

@Component({
  selector: 'app-member-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  templateUrl: './member-card.component.html',
})
export class MemberCardComponent implements OnInit {
  private readonly memberService = inject(MembersService);

  readonly member = input.required<Member>();
  readonly workload = input.required<number>();

  name = signal('');
  role = signal('');
  editing = signal(false);
  saving = signal(false);
  message = signal('');

  note = '';

  ngOnInit(): void {
    this.name.set(this.member().name);
    this.role.set(this.member().role);
  }

  protected toggleEditor(): void {
    this.message.set('');
    this.editing.update((editing) => !editing);
  }

  protected save(): void {
    const name = this.name().trim();
    const role = this.role().trim();
    if (!name || !role || this.saving()) return;

    this.saving.set(true);
    this.message.set('');
    this.memberService
      .edit({ ...this.member(), name, role })
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: () => {
          this.name.set(name);
          this.role.set(role);
          this.editing.set(false);
          this.message.set('Профиль сохранён');
        },
        error: () => this.message.set('Не удалось сохранить профиль'),
      });
  }
}
