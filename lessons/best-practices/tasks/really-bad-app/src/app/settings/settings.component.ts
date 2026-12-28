import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MockServerService } from '../core/mock-server.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);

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
  loading = signal(true);
  saving = signal(false);
  message = signal('');
  compact = signal(window.innerWidth < 900);

  readonly previewName = computed(
    () => this.teamName().trim() || 'Ваша команда',
  );
  readonly monthlyHours = computed(() => this.weeklyHours() * 4);

  ngOnInit(): void {
    this.server.getPreferences()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((preferences) => {
        this.form.patchValue(preferences);
        this.teamName.set(preferences.teamName);
        this.weeklyHours.set(preferences.weeklyHours);
        this.loading.set(false);
      });
    this.form.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        this.teamName.set(value.teamName ?? '');
        this.weeklyHours.set(value.weeklyHours ?? 0);
        this.message.set('');
      });
    const onResize = () => this.compact.set(window.innerWidth < 900);
    window.addEventListener('resize', onResize);
    this.destroyRef.onDestroy(() => window.removeEventListener('resize', onResize));
  }

  private readonly displayNameInput = viewChild<ElementRef<HTMLInputElement>>('displayNameInput');

  focusName(): void {
    this.displayNameInput()?.nativeElement.focus();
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
    this.server.savePreferences(preferences)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.saving.set(false);
          this.message.set('Настройки сохранены');
        },
        error: () => {
          this.saving.set(false);
          this.message.set('Не удалось сохранить настройки');
        },
      });
  }
}
