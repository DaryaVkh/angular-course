import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, defer, delay, map, timer } from 'rxjs';
import {
  MOCK_ACTIVITY,
  MOCK_MEMBERS,
  MOCK_NOTICES,
  MOCK_PREFERENCES,
  MOCK_TASKS,
} from '../mocks';
import {
  Activity,
  Member,
  Notice,
  Preferences,
  Task,
  TaskStatus,
} from '../models';

@Injectable({ providedIn: 'root' })
export class MockServerService {
  tasks$ = new BehaviorSubject<Task[]>(structuredClone(MOCK_TASKS));
  members$ = new BehaviorSubject<Member[]>(structuredClone(MOCK_MEMBERS));
  notices$ = new BehaviorSubject<Notice[]>(structuredClone(MOCK_NOTICES));
  preferences$ = new BehaviorSubject<Preferences>(
    structuredClone(MOCK_PREFERENCES),
  );
  activity$ = new BehaviorSubject<Activity[]>(structuredClone(MOCK_ACTIVITY));

  private nextTaskId = 113;
  private nextMemberId = 6;
  private nextNoticeId = 6;
  private nextActivityId = 4;

  getTasks(): Observable<Task[]> {
    return this.tasks$.pipe(delay(500));
  }

  getMembers(): Observable<Member[]> {
    return this.members$.pipe(delay(650));
  }

  getNotices(): Observable<Notice[]> {
    return this.notices$.pipe(delay(450));
  }

  getPreferences(): Observable<Preferences> {
    return this.preferences$.pipe(delay(350));
  }

  getActivity(): Observable<Activity[]> {
    return this.activity$.pipe(delay(550));
  }

  addTask(title: string, memberId: number): Observable<Task> {
    return this.respond(() => {
      const task: Task = {
        id: this.nextTaskId++,
        title,
        memberId,
        project: 'Команда',
        status: 'backlog',
        priority: 'normal',
        estimate: 4,
      };
      this.tasks$.next([task, ...this.tasks$.value]);
      this.record(`Добавлена задача «${title}»`);
      return task;
    });
  }

  setTaskStatus(id: number, status: TaskStatus): Observable<void> {
    return this.respond(() => {
      const task = this.tasks$.value.find((item) => item.id === id);
      if (task) {
        this.tasks$.next(
          this.tasks$.value.map((item) =>
            item.id === id ? { ...item, status } : item,
          ),
        );
        this.record(`Изменён статус задачи «${task.title}»`);
      }
    });
  }

  deleteTask(id: number): Observable<void> {
    return this.respond(() => {
      const task = this.tasks$.value.find((item) => item.id === id);
      if (task) {
        this.tasks$.next(this.tasks$.value.filter((item) => item.id !== id));
        this.record(`Удалена задача «${task.title}»`);
      }
    });
  }

  reverseTasks(): Observable<void> {
    return this.respond(() => {
      this.tasks$.next([...this.tasks$.value].reverse());
    });
  }

  addMember(name: string, role: string): Observable<Member> {
    return this.respond(() => {
      const member: Member = {
        id: this.nextMemberId++,
        name,
        role,
        capacity: 32,
        active: true,
        color: '#c4cce9',
      };
      this.members$.value.unshift(member);
      this.members$.next(this.members$.value);
      this.record(`${name} теперь в команде`);
      return member;
    });
  }

  saveMember(member: Member): Observable<void> {
    return this.respond(() => {
      const index = this.members$.value.findIndex(
        (item) => item.id === member.id,
      );
      if (index >= 0) this.members$.value[index] = member;
      this.members$.next(this.members$.value);
      this.record(`Обновлён профиль: ${member.name}`);
    });
  }

  reverseMembers(): Observable<void> {
    return this.respond(() => {
      this.members$.next([...this.members$.value].reverse());
    });
  }

  markNoticeRead(id: number): Observable<void> {
    return this.respond(() => {
      const notice = this.notices$.value.find((item) => item.id === id);
      if (notice) {
        this.notices$.next(
          this.notices$.value.map((item) =>
            item.id === id ? { ...item, read: true } : item,
          ),
        );
      }
    });
  }

  deleteNotice(id: number): Observable<void> {
    return this.respond(() => {
      this.notices$.next(
        this.notices$.value.filter((notice) => notice.id !== id),
      );
    });
  }

  sendTestNotice(): Observable<void> {
    return this.respond(() => {
      const notice: Notice = {
        id: this.nextNoticeId++,
        message: 'Вы получили новое тестовое уведомление',
        category: 'system',
        read: false,
        createdAt: new Date().toISOString(),
      };
      this.notices$.next([notice, ...this.notices$.value]);
    });
  }
  
  savePreferences(preferences: Preferences): Observable<Preferences> {
    return this.respond(() => {
      this.preferences$.next(preferences);
      this.record('Настройки рабочего пространства сохранены');
      return preferences;
    });
  }

  private respond<T>(operation: () => T): Observable<T> {
    return defer(() => timer(600).pipe(map(() => operation())));
  }

  private record(message: string): void {
    this.activity$.value.unshift({
      id: this.nextActivityId++,
      message,
      createdAt: new Date().toISOString(),
    });
    this.activity$.next(this.activity$.value);
  }

  setTaskPriority(id: number, priority: Task['priority']): Observable<void> {
    return this.respond(() => {
      const task = this.tasks$.value.find((item) => item.id === id);
      if (task) {
        this.tasks$.next(
          this.tasks$.value.map((item) =>
            item.id === id ? { ...item, priority } : item,
          ),
        );
        this.record(`Изменён приоритет задачи «${task.title}»`);
      }
    });
  }
}
