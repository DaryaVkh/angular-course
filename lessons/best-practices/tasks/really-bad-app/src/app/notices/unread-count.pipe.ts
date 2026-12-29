import { Pipe, PipeTransform } from '@angular/core';
import { Notice } from './model';

@Pipe({
  name: 'unreadCount',
})
export class UnreadCountPipe implements PipeTransform {
  transform(notices: Notice[]): number {
    return notices.filter((notice) => !notice.read).length;
  }
}
