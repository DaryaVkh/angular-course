import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'timeAgo' })
export class TimeAgoPipe implements PipeTransform {
  private readonly formatter = new Intl.RelativeTimeFormat('ru', {
    numeric: 'always',
  });

  transform(createdAt: Date): string {
    const elapsedMinutes = Math.floor(
      Math.max(0, Date.now() - createdAt.getTime()) / 60_000,
    );

    if (elapsedMinutes === 0) {
      return 'только что';
    }
    if (elapsedMinutes < 60) {
      return this.formatter.format(-elapsedMinutes, 'minute');
    }
    if (elapsedMinutes < 1_440) {
      return this.formatter.format(-Math.floor(elapsedMinutes / 60), 'hour');
    }

    return this.formatter.format(-Math.floor(elapsedMinutes / 1_440), 'day');
  }
}
