import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize, map, take, tap } from 'rxjs';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  server = inject(MockServerService);
  destroyRef = inject(DestroyRef);
  form = new FormGroup({
    teamName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(80)],
    }),
    displayName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(80)],
    }),
    weeklyHours: new FormControl(32, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(1), Validators.max(80)],
    }),
    digest: new FormControl(true, { nonNullable: true }),
  });
  loading = signal(true);
  saving = signal(false);
  message = signal('');
  formValue = toSignal(
    this.form.valueChanges.pipe(
      tap(() => this.message.set('')),
      map(() => this.form.getRawValue()),
    ),
    { initialValue: this.form.getRawValue() },
  );
  previewName = computed(
    () => this.formValue().teamName.trim() || 'Ваша команда',
  );
  monthlyHours = computed(() => this.formValue().weeklyHours * 4);

  ngOnInit(): void {
    this.server
      .getPreferences()
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((preferences) => {
        this.form.patchValue(preferences);
        this.loading.set(false);
      });
  }

  focusName(): void {
    document.querySelector<HTMLInputElement>('#display-name')?.focus();
  }

  save(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const preferences = this.form.getRawValue();
    if (!preferences.teamName.trim() || !preferences.displayName.trim()) {
      this.message.set('Название команды и имя не должны состоять из пробелов');
      return;
    }
    this.saving.set(true);
    this.server
      .savePreferences(preferences)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.saving.set(false)),
      )
      .subscribe(() => {
        this.message.set('Настройки сохранены');
      });
  }
}
