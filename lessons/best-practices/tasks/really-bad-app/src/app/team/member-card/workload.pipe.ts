import { Pipe, PipeTransform } from '@angular/core';
import { Task } from '../../models';

@Pipe({ name: 'workload', pure: false })
export class WorkloadPipe implements PipeTransform {
  transform(tasks: Task[], memberId: number): number {
    return tasks
      .filter((task) => task.memberId === memberId && task.status !== 'done')
      .reduce((hours, task) => hours + task.estimate, 0);
  }
}
