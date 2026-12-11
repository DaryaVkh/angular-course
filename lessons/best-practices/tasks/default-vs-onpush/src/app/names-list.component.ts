import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatDivider, MatList } from '@angular/material/list';
import { NamesListItemComponent } from './names-list-item.component';

@Component({
  imports: [MatDivider, MatList, NamesListItemComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'names-list',
  template: `
    <mat-list class="flex w-full">
      @if (names()?.length === 0) {
        <div class="empty-list-label">Empty list</div>
      }
      @for (name of names(); track name) {
        <names-list-item [name]="name" />
      }
      @if (names()?.length !== 0) {
        <mat-divider></mat-divider>
      }
    </mat-list>
  `,
})
export class NamesListComponent {
  names = input.required<string[]>();
}
