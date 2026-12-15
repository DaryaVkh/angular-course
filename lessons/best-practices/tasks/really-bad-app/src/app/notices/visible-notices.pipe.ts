import { Pipe, PipeTransform } from '@angular/core';
import { Notice } from './model';

@Pipe({
  name: 'visibleNotices',
})
export class VisibleNoticesPipe implements PipeTransform {
  transform(notices: Notice[], onlyUnread: boolean): Notice[] {
    return notices
      .filter((notice) => !onlyUnread || !notice.read)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
