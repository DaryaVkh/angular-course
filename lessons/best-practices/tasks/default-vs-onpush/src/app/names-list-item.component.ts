import { CDFlashingDirective } from '@angular-challenges/shared/directives';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatListItem } from '@angular/material/list';

@Component({
  imports: [CDFlashingDirective, MatListItem],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'names-list-item',
  template: `
    <mat-list-item cd-flash class="text-orange-500">
      <div class="flex justify-between">
        <h3 title="Name">
          {{ name() }}
        </h3>
      </div>
    </mat-list-item>
  `,
})
export class NamesListItemComponent {
  name = input.required<string>();
}
