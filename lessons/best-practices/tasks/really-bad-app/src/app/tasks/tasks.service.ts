import { inject, Injectable } from '@angular/core';
import { BehaviorSubject, delay, Observable } from 'rxjs';
import { Priority, Task, TaskStatus } from './tasks.model';
import { MOCK_TASKS } from './mocks';
import { ApiService } from '../core/api.service';
import { ActivitiesService } from '../activities/activities.service';

@Injectable({
  providedIn: 'root',
})
export class TasksService {
  api = inject(ApiService);
  activities = inject(ActivitiesService);

  tasks$ = new BehaviorSubject<Task[]>(structuredClone(MOCK_TASKS));

  private nextTaskId = 113;

  list(): Observable<Task[]> {
    return this.tasks$.pipe(delay(500));
  }

  add(title: string, memberId: number): Observable<Task> {
    return this.api.respond(() => {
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
      this.activities.record(`Добавлена задача «${title}»`);
      return task;
    });
  }

  setTaskStatus(id: number, status: TaskStatus): Observable<void> {
    return this.api.respond(() => {
      const task = this.tasks$.value.find((item) => item.id === id);
      if (task) {
        task.status = status;
        this.tasks$.next([...this.tasks$.value]);
        this.activities.record(`Изменён статус задачи «${task.title}»`);
      }
    });
  }

  setTaskPriority(id: number, priority: Priority): Observable<void> {
    return this.api.respond(() => {
      this.tasks$.next(
        this.tasks$.value.map((task) =>
          task.id === id ? { ...task, priority } : task,
        ),
      );
    });
  }

  deleteTask(id: number): Observable<void> {
    return this.api.respond(() => {
      const tasks = this.tasks$.value;
      const index = tasks.findIndex((task) => task.id === id);
      if (index >= 0) {
        const [task] = tasks.splice(index, 1);
        this.tasks$.next([...tasks]);
        this.activities.record(`Удалена задача «${task.title}»`);
      }
    });
  }

  reverseTasks(): Observable<void> {
    return this.api.respond(() => {
      this.tasks$.value.reverse();
      this.tasks$.next([...this.tasks$.value]);
    });
  }
}
