import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { finalize, map } from 'rxjs';
import { BookingReceipt, BookingService, Tour } from './booking.service';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly bookingService = inject(BookingService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly changeDetector = inject(ChangeDetectorRef);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  protected readonly tours = signal<Tour[] | null>(null);
  protected readonly saving = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly receipt = signal<BookingReceipt | null>(null);
  protected readonly guests = this.formBuilder.array<FormControl<string>>([]);
  protected readonly contact = this.formBuilder.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: this.formBuilder.control('', {
      validators: [Validators.required, Validators.email],
      asyncValidators: (control) =>
        this.bookingService
          .isEmailAvailable(control.value)
          .pipe(map((available) => (available ? null : { emailTaken: true }))),
      updateOn: 'blur',
    }),
  });
  private readonly tourId = this.formBuilder.control('', Validators.required);
  private readonly capacityValidator: ValidatorFn = () => {
    const tour = this.selectedTour;
    return tour && this.seatsNeeded > tour.seats
      ? { insufficientSeats: true }
      : null;
  };
  protected readonly form = this.formBuilder.group(
    { contact: this.contact, tourId: this.tourId, guests: this.guests },
    { validators: this.capacityValidator },
  );

  constructor() {
    this.form.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.changeDetector.markForCheck());
    this.refreshTours();
  }

  protected get selectedTour(): Tour | undefined {
    return this.tours()?.find(({ id }) => id === this.tourId.value);
  }

  protected get seatsNeeded(): number {
    return this.guests.length + 1;
  }

  protected addGuest(): void {
    this.guests.push(
      this.formBuilder.control('', [
        Validators.required,
        Validators.minLength(2),
      ]),
    );
  }

  protected removeGuest(index: number): void {
    this.guests.removeAt(index);
  }

  protected submit(): void {
    if (!this.form.valid || this.saving() || !this.selectedTour) {
      return;
    }

    this.errorMessage.set('');
    this.receipt.set(null);
    this.saving.set(true);

    this.bookingService
      .book(this.form.getRawValue())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (receipt) => {
          this.guests.clear();
          this.form.reset();
          this.receipt.set(receipt);
          this.refreshTours();
        },
        error: (error: unknown) => {
          this.errorMessage.set(
            error instanceof Error
              ? error.message
              : 'Не удалось сохранить бронь.',
          );
          this.refreshTours();
        },
      });
  }

  private refreshTours(): void {
    this.bookingService
      .getTours()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((tours) => {
        this.tours.set(tours);
        this.form.updateValueAndValidity();
      });
  }
}
