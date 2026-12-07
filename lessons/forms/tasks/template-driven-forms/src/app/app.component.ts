import { Component } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';

interface WorkshopRegistration {
  contact: { name: string; email: string };
  workshop: string;
  termsAccepted: boolean;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.component.html',
})
export class AppComponent {
  protected readonly workshops = [
    { id: 'pottery', title: 'Керамика' },
    { id: 'watercolor', title: 'Акварель' },
    { id: 'printmaking', title: 'Линогравюра' },
  ];

  protected confirmation: { name: string; workshopTitle: string } | null = null;

  protected submit(form: NgForm): void {
    if (form.invalid) {
      return;
    }

    const registration: WorkshopRegistration = form.value;
    const workshop = this.workshops.find(
      ({ id }) => id === registration.workshop,
    );
    if (workshop) {
      this.confirmation = {
        name: registration.contact.name,
        workshopTitle: workshop.title,
      };
    }
  }

  protected reset(form: NgForm): void {
    form.resetForm({
      contact: { name: '', email: '' },
      workshop: '',
      termsAccepted: false,
    });
    this.confirmation = null;
  }
}
