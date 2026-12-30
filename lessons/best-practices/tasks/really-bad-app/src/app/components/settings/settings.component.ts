import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent {
  server = inject(MockServerService);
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
  teamName = signal('');
  weeklyHours = signal(32);
  readonly previewName = computed(
    () => this.teamName().trim() || 'Ваша команда',
  );
  readonly monthlyHours = computed(() => this.weeklyHours() * 4);
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly message = signal('');

  constructor() {
    this.server
      .getPreferences()
      .pipe(takeUntilDestroyed())
      .subscribe((preferences) => {
        if (this.saving() || this.form.dirty) return;
        this.form.patchValue(preferences, { emitEvent: false });
        this.teamName.set(preferences.teamName);
        this.weeklyHours.set(preferences.weeklyHours);
        this.loading.set(false);
      });
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      this.teamName.set(value.teamName ?? '');
      this.weeklyHours.set(value.weeklyHours ?? 0);
      this.message.set('');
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
    this.form.markAsPristine();
    this.server.savePreferences(preferences).subscribe(() => {
      this.saving.set(false);
      if (this.form.dirty) return;
      this.message.set('Настройки сохранены');
    });
  }
}
