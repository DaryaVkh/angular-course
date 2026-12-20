import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

interface RegistrationData {
  contact: {
    name: string;
    email: string;
  };
  workshop: string;
  termsAccepted: boolean;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly workshopTitles: Record<string, string> = {
    pottery: 'Керамика',
    watercolor: 'Акварель',
    printmaking: 'Линогравюра',
  };

  protected model: RegistrationData = {
    contact: {
      name: '',
      email: '',
    },
    workshop: '',
    termsAccepted: false,
  };

  protected submission: RegistrationData | null = null;

  protected submit(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    this.submission = form.value as RegistrationData;
  }

  protected reset(form: NgForm): void {
    form.resetForm({
      contact: {
        name: '',
        email: '',
      },
      workshop: '',
      termsAccepted: false,
    });
    this.submission = null;
  }
}
