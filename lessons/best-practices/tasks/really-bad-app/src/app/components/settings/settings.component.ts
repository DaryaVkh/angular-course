import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  effect,
  inject,
  signal,
} from '@angular/core';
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
  changeDetection: ChangeDetectionStrategy.Default,
})
export class SettingsComponent implements OnInit {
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
  previewName = signal('');
  monthlyHours = signal(128);
  loading = true;
  saving = false;
  message = '';
  compact = window.innerWidth < 900;

  constructor() {
    effect(() =>
      this.previewName.set(this.teamName().trim() || 'Ваша команда'),
    );
    effect(() => this.monthlyHours.set(this.weeklyHours() * 4));
  }

  ngOnInit(): void {
    this.server.getPreferences().subscribe((preferences) => {
      if (this.saving || this.form.dirty) return;
      this.form.patchValue(preferences, { emitEvent: false });
      this.teamName.set(preferences.teamName);
      this.weeklyHours.set(preferences.weeklyHours);
      this.loading = false;
    });
    this.form.valueChanges.subscribe((value) => {
      this.teamName.set(value.teamName ?? '');
      this.weeklyHours.set(value.weeklyHours ?? 0);
      this.message = '';
    });
    window.addEventListener(
      'resize',
      () => (this.compact = window.innerWidth < 900),
    );
  }

  focusName(): void {
    document.querySelector<HTMLInputElement>('#display-name')?.focus();
  }

  save(): void {
    if (this.form.invalid || this.saving) {
      this.form.markAllAsTouched();
      return;
    }
    const preferences = this.form.getRawValue();
    if (!preferences.teamName.trim() || !preferences.displayName.trim()) {
      this.message = 'Название команды и имя не должны состоять из пробелов';
      return;
    }
    this.saving = true;
    this.form.markAsPristine();
    this.server.savePreferences(preferences).subscribe(() => {
      this.saving = false;
      if (this.form.dirty) return;
      this.message = 'Настройки сохранены';
    });
  }
}
