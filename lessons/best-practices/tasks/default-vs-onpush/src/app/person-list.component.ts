import {
  ChangeDetectionStrategy,
  Component,
  input,
  model,
} from '@angular/core';

import { CDFlashingDirective } from '@angular-challenges/shared/directives';
import { TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { PersonRowsComponent } from './person-rows.component';

@Component({
  selector: 'app-person-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    PersonRowsComponent,
    MatFormFieldModule,
    MatInputModule,
    CDFlashingDirective,
    TitleCasePipe,
  ],
  template: `
    <h1 class="text-center font-semibold" title="Title">
      {{ title() | titlecase }}
    </h1>

    <mat-form-field class="w-4/5" cd-flash>
      <input
        placeholder="Add one member to the list"
        matInput
        type="text"
        [(ngModel)]="label"
        (keydown.enter)="addPerson()" />
    </mat-form-field>

    <app-person-rows [names]="names()" />
  `,
  host: {
    class: 'w-full flex flex-col items-center',
  },
})
export class PersonListComponent {
  readonly names = model<readonly string[]>([]);
  title = input('');

  label = '';

  addPerson(): void {
    const name = this.label.trim();
    if (name) {
      this.names.update((names) => [name, ...names]);
      this.label = '';
    }
  }
}
