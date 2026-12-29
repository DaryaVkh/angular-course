import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

type Workshop = 'pottery' | 'watercolor' | 'printmaking';

type RegisterDTO = {
  contacts: {
    email: string;
    name: string;
  };
  workshop: Workshop;
  termsAccepted: boolean;
};

const WORKSHOP_LABELS = {
  pottery: 'Керамика',
  watercolor: 'Акварель',
  printmaking: 'Линогравюра',
} as const satisfies Record<Workshop, string>;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  imports: [FormsModule],
})
export class AppComponent {
  protected submitted = false;
  protected readonly WORKSHOP_LABELS = WORKSHOP_LABELS;

  registration: RegisterDTO | null = null;

  model = {
    contacts: {
      email: '',
      name: '',
    },
    workshop: '',
    termsAccepted: false,
  };

  protected submit(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    this.submitted = true;
    this.registration = form.value;
  }
}
