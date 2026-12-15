import { Component, inject, input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member } from '../../models';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule],
  templateUrl: './member-card.component.html',
})
export class MemberCardComponent {
  member = input.required<Member>();
  workload = input.required<number>();

  server = inject(MockServerService);
  editing = false;
  note = '';
  saving = false;
  message = '';

  save(): void {
    if (!this.member().name.trim() || !this.member().role.trim() || this.saving)
      return;
    this.saving = true;
    this.server.saveMember(this.member()).subscribe(() => {
      this.saving = false;
      this.editing = false;
      this.message = 'Профиль сохранён';
    });
  }
}
