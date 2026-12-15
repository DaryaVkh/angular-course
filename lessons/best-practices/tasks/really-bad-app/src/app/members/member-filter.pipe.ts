import { Pipe, PipeTransform } from '@angular/core';
import { Member } from './model';

@Pipe({
  name: 'memberFilter',
})
export class MemberFilterPipe implements PipeTransform {
  transform(members: Member[], query: string): Member[] {
    return members.filter((member) =>
      `${member.name} ${member.role}`
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );
  }
}
