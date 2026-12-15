import { Component, computed, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Member } from '../../models';
import { MockServerService } from '../../services/mock-server.service';
import { TasksService } from '../../tasks/tasks.service';
import { MemberCardComponent } from '../member-card/member-card.component';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-team',
  imports: [FormsModule, MemberCardComponent],
  templateUrl: './team.component.html',
})
export class TeamComponent implements OnInit {
  server = inject(MockServerService);
  tasksService = inject(TasksService);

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

  members: Member[] = [];
  name = '';
  role = '';
  query = '';
  loading = true;
  saving = false;
  reordering = false;

  ngOnInit(): void {
    this.server.getMembers().subscribe((members) => {
      this.members = members;
      this.loading = false;
    });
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
