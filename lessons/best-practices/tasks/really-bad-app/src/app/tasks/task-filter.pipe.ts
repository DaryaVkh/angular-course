import { Pipe, PipeTransform } from '@angular/core';
import { Task } from './tasks.model';

@Pipe({ name: 'taskFilter' })
export class TaskFilterPipe implements PipeTransform {
  transform(tasks: Task[], query: string, status: string): Task[] {
    return tasks.filter(
      (task) =>
        `${task.title} ${task.project}`
          .toLowerCase()
          .includes(query.trim().toLowerCase()) &&
        (status === 'all' || task.status === status),
    );
  }
}
