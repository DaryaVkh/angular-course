import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member } from '../../models';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule],
  templateUrl: './member-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MemberCardComponent {
  @Input({ required: true }) member!: Member;
  @Input({ required: true }) workload!: number;
  server = inject(MockServerService);
  draft: Member | null = null;
  note = '';
  readonly saving = signal(false);
  readonly message = signal('');

  toggleEditor(): void {
    this.message.set('');
    this.draft = this.draft ? null : { ...this.member };
  }

  save(): void {
    const draft = this.draft;
    if (!draft?.name.trim() || !draft.role.trim() || this.saving()) return;
    this.saving.set(true);
    this.server.saveMember({ ...draft }).subscribe(() => {
      this.saving.set(false);
      this.draft = null;
      this.message.set('Профиль сохранён');
    });
  }
}
