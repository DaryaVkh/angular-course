import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Member, Task } from '../../models';
import { MockServerService } from '../../services/mock-server.service';
import { MemberCardComponent } from '../member-card/member-card.component';

@Component({
  selector: 'app-team',
  imports: [FormsModule, MemberCardComponent],
  templateUrl: './team.component.html',
  changeDetection: ChangeDetectionStrategy.Default,
})
export class TeamComponent {
  server = inject(MockServerService);
  members: Member[] = [];
  tasks: Task[] = [];
  name = '';
  role = '';
  query = '';
  loading = true;
  saving = false;
  reordering = false;

  constructor() {
    this.server
      .getMembers()
      .pipe(takeUntilDestroyed())
      .subscribe((members) => {
        this.members = members;
        this.loading = false;
      });
    this.server
      .getTasks()
      .pipe(takeUntilDestroyed())
      .subscribe((tasks) => (this.tasks = tasks));
  }

  getMembers(): Member[] {
    return this.members.filter((member) =>
      `${member.name} ${member.role}`
        .toLowerCase()
        .includes(this.query.trim().toLowerCase()),
    );
  }

  add(): void {
    if (!this.name.trim() || !this.role.trim() || this.saving) return;
    this.saving = true;
    this.server.addMember(this.name.trim(), this.role.trim()).subscribe(() => {
      this.name = '';
      this.role = '';
      this.saving = false;
    });
  }

  reverse(): void {
    this.reordering = true;
    this.server.reverseMembers().subscribe(() => (this.reordering = false));
  }
}
