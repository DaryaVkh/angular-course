import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../models';

@Pipe({ name: 'taskFilter' })
export class TaskFilterPipe implements PipeTransform {
  transform(tasks: Task[], query: string, status: string): Task[] {
    const search = query.trim().toLowerCase();
    return tasks.filter(
      (task) =>
        `${task.title} ${task.project}`.toLowerCase().includes(search) &&
        (status === 'all' || task.status === status),
    );
  }
}
