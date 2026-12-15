import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MembersService } from '../members.service';
import { MockServerService } from '../../services/mock-server.service';
import { TasksService } from '../../tasks/tasks.service';
import { MemberCardComponent } from '../member-card/member-card.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { MemberFilterPipe } from '../member-filter.pipe';

@Component({
  selector: 'app-team-page',
  imports: [FormsModule, MemberCardComponent, MemberFilterPipe],
  templateUrl: './team-page.html',
})
export class TeamPage {
  server = inject(MockServerService);
  tasksService = inject(TasksService);
  membersService = inject(MembersService);

  tasks = toSignal(this.tasksService.list());
  workLoads = computed(() =>
    this.tasks()
      ?.filter((t) => t.status !== 'done')
      .reduce((map, item) => {
        const member = item.memberId;
        const memberEstimate = map.get(member) ?? 0;
        return map.set(member, memberEstimate + item.estimate);
      }, new Map()),
  );

  members = toSignal(this.membersService.list());

  name = '';
  role = '';
  query = '';
  loading = computed(() => !this.members());
  saving = false;
  reordering = false;

  add(): void {
    if (!this.name.trim() || !this.role.trim() || this.saving) return;
    this.saving = true;
    this.membersService
      .add(this.name.trim(), this.role.trim())
      .subscribe(() => {
        this.name = '';
        this.role = '';
        this.saving = false;
      });
  }

  reverse(): void {
    this.reordering = true;
    this.membersService.reverse().subscribe(() => (this.reordering = false));
  }
}
