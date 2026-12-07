import { CDFlashingDirective } from '@angular-challenges/shared/directives';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatListModule } from '@angular/material/list';

@Component({
  selector: 'app-person-rows',
  imports: [MatListModule, CDFlashingDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <mat-list class="flex w-full">
      @if (names().length === 0) {
        <div class="empty-list-label">Empty list</div>
      }
      @for (name of names(); track $index) {
        <mat-list-item cd-flash class="text-orange-500">
          <div class="flex justify-between">
            <h3 title="Name">
              {{ name }}
            </h3>
          </div>
        </mat-list-item>
      }
      @if (names().length !== 0) {
        <mat-divider></mat-divider>
      }
    </mat-list>
  `,
  host: { class: 'w-full' },
})
export class PersonRowsComponent {
  readonly names = input.required<readonly string[]>();
}
