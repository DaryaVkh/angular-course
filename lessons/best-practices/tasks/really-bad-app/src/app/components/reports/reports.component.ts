import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task } from '../../tasks/tasks.model';
import { TasksService } from '../../tasks/tasks.service';
import { MembersService } from '../../members/members.service';
import { PreferencesService } from '../../preferences/preferences.service';
import { Member } from '../../members/model';

@Component({
  selector: 'app-reports',
  imports: [FormsModule],
  templateUrl: './reports.component.html',
})
export class ReportsComponent implements OnInit {
  taskService = inject(TasksService);
  memberService = inject(MembersService);
  preferencesService = inject(PreferencesService);

  tasks: Task[] = [];
  members: Member[] = [];
  weeks = signal(4);
  weeklyHours = signal(32);
  plannedCapacity = signal(128);
  loading = true;

  constructor() {
    effect(() => this.plannedCapacity.set(this.weeks() * this.weeklyHours()));
  }

  ngOnInit(): void {
    this.taskService.list().subscribe((tasks) => {
      this.tasks = tasks;
      this.loading = false;
    });
    this.memberService.list().subscribe((members) => (this.members = members));
    this.preferencesService
      .getPreferences()
      .subscribe((preferences) =>
        this.weeklyHours.set(preferences.weeklyHours),
      );
  }

  buildRows(): {
    id: number;
    name: string;
    done: number;
    total: number;
    hours: number;
    completion: number;
  }[] {
    return this.members
      .map((member) => {
        const tasks = this.tasks
          .filter((task) => task.memberId === member.id)
          .sort((a, b) => b.estimate - a.estimate);
        const done = tasks.filter((task) => task.status === 'done').length;
        return {
          id: member.id,
          name: member.name,
          done,
          total: tasks.length,
          hours: tasks.reduce((total, task) => total + task.estimate, 0),
          completion: tasks.length
            ? Math.round((done / tasks.length) * 100)
            : 0,
        };
      })
      .sort((a, b) => b.hours - a.hours);
  }

  getTotalHours(): number {
    return this.buildRows().reduce((total, row) => total + row.hours, 0);
  }

  buildProjects(): {
    name: string;
    total: number;
    done: number;
    progress: number;
  }[] {
    return [...new Set(this.tasks.map((task) => task.project))].map((name) => {
      const tasks = this.tasks.filter((task) => task.project === name);
      const done = tasks.filter((task) => task.status === 'done').length;
      return {
        name,
        total: tasks.length,
        done,
        progress: Math.round((done / tasks.length) * 100),
      };
    });
  }
}
