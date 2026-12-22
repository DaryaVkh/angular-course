import {
  ChangeDetectionStrategy,
  Component,
  Input,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member, Task } from '../../models';
import { WorkloadPipe } from '../../pipes/workload.pipe';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-member-card',
  imports: [FormsModule, WorkloadPipe],
  templateUrl: './member-card.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class MemberCardComponent {
  @Input({ required: true }) member!: Member;
  @Input() tasks: Task[] = [];
  server = inject(MockServerService);
  editing = false;
  note = '';
  saving = false;
  message = '';

  save(): void {
    if (!this.member.name.trim() || !this.member.role.trim() || this.saving)
      return;
    this.saving = true;
    this.server.saveMember(this.member).subscribe(() => {
      this.saving = false;
      this.editing = false;
      this.message = 'Профиль сохранён';
    });
  }
}
