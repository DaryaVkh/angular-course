import { Component, inject, input, linkedSignal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MockServerService } from '../../services/mock-server.service';
import { MembersService } from '../members.service';
import { Member } from '../model';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule],
  templateUrl: './member-card.component.html',
})
export class MemberCardComponent {
  memberService = inject(MembersService);
  server = inject(MockServerService);

  member = input.required<Member>();
  workload = input.required<number>();

  memberDraft = linkedSignal(() => ({ ...this.member() }));

  editing = false;
  note = '';
  saving = false;
  message = '';

  save(): void {
    if (
      !this.memberDraft().name.trim() ||
      !this.memberDraft().role.trim() ||
      this.saving
    )
      return;
    this.saving = true;
    this.memberService.edit(this.memberDraft()).subscribe(() => {
      this.saving = false;
      this.editing = false;
      this.message = 'Профиль сохранён';
    });
  }
}
