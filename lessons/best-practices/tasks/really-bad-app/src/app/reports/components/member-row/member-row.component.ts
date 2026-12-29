import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';
import { MemberRow } from '../../reports.model';

@Component({
  selector: 'tr[app-member-row]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <td>
      <strong>{{ memberRow().name }}</strong>
    </td>
    <td>{{ memberRow().total }}</td>
    <td>{{ memberRow().done }}</td>
    <td>{{ memberRow().hours }} ч</td>
    <td>
      <div class="table-progress">
        <div class="progress-track">
          <span [style.width.%]="completion()"></span>
        </div>
        <span>{{ completion() }}%</span>
      </div>
    </td>
  `,
})
export class MemberRowComponent {
  readonly memberRow = input.required<MemberRow>();
  protected readonly completion = computed(() => {
    const { done, total } = this.memberRow();
    return total ? Math.round((done / total) * 100) : 0;
  });
}
