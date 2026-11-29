import { AsyncPipe } from '@angular/common';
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
  AbstractControl,
  AsyncValidatorFn,
  FormArray,
  FormBuilder,
  FormControl,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { finalize, map, Observable, of, tap } from 'rxjs';
import { BookingReceipt, BookingService, Tour } from './booking.service';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, ReactiveFormsModule],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly bookingService = inject(BookingService);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly formBuilder = inject(FormBuilder).nonNullable;

  private tours: Tour[] = [];

  private readonly emailAvailableValidator: AsyncValidatorFn = (
    control: AbstractControl<string>,
  ) => {
    const email = control.value?.trim();
    if (!email) {
      return of(null);
    }

    return this.bookingService.isEmailAvailable(email).pipe(
      map((available) => (available ? null : { emailTaken: true })),
      finalize(() => this.cdr.markForCheck()),
    );
  };

  private readonly seatsValidator: ValidatorFn = (
    control: AbstractControl,
  ): ValidationErrors | null => {
    const tourId = control.get('tourId')?.value as string | undefined;
    const guests = control.get('guests') as FormArray | null;
    if (!tourId) {
      return null;
    }

    const tour = this.tours.find(({ id }) => id === tourId);
    if (!tour) {
      return null;
    }

    const requiredSeats = (guests?.length ?? 0) + 1;
    return requiredSeats > tour.seats ? { notEnoughSeats: true } : null;
  };

  protected readonly form = this.formBuilder.group(
    {
      contact: this.formBuilder.group({
        name: ['', [Validators.required, Validators.minLength(2)]],
        email: [
          '',
          {
            validators: [Validators.required, Validators.email],
            asyncValidators: [this.emailAvailableValidator],
            updateOn: 'blur',
          },
        ],
      }),
      tourId: ['', Validators.required],
      guests: this.formBuilder.array<FormControl<string>>([]),
    },
    { validators: [this.seatsValidator] },
  );

  protected tours$ = this.loadTours();

  protected readonly saving = signal<boolean>(false);
  protected errorMessage = '';
  protected receipt: BookingReceipt | null = null;

  protected get nameControl(): FormControl<string> {
    return this.form.controls.contact.controls.name;
  }

  protected get emailControl(): FormControl<string> {
    return this.form.controls.contact.controls.email;
  }

  protected get tourControl(): FormControl<string> {
    return this.form.controls.tourId;
  }

  protected get guests(): FormArray<FormControl<string>> {
    return this.form.controls.guests;
  }

  protected get requiredSeats(): number {
    return this.guests.length + 1;
  }

  protected get selectedTour(): Tour | undefined {
    return this.tours.find(({ id }) => id === this.tourControl.value);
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
    if (this.form.invalid || this.form.pending || this.saving()) {
      return;
    }

    this.saving.set(true);
    this.errorMessage = '';

    this.bookingService
      .book(this.form.getRawValue())
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe({
        next: (receipt) => {
          this.receipt = receipt;
          this.guests.clear();
          this.form.reset();
          this.tours$ = this.loadTours();
        },
        error: (error: unknown) => {
          this.errorMessage =
            error instanceof Error
              ? error.message
              : 'Не удалось оформить бронирование.';
        },
      });
  }

  private loadTours(): Observable<Tour[]> {
    return this.bookingService.getTours().pipe(
      tap((tours) => {
        this.tours = tours;
        this.form.updateValueAndValidity();
      }),
    );
  }
}
