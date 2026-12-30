import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member } from '../../models';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule],
  templateUrl: './member-card.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class MemberCardComponent {
  @Input({ required: true }) member!: Member;
  @Input({ required: true }) workload!: number;
  server = inject(MockServerService);
  draft: Member | null = null;
  note = '';
  saving = false;
  message = '';

  toggleEditor(): void {
    this.message = '';
    this.draft = this.draft ? null : { ...this.member };
  }

  save(): void {
    const draft = this.draft;
    if (!draft?.name.trim() || !draft.role.trim() || this.saving) return;
    this.saving = true;
    this.server.saveMember({ ...draft }).subscribe(() => {
      this.saving = false;
      this.draft = null;
      this.message = 'Профиль сохранён';
    });
  }
}
