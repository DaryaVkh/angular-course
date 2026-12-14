import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { finalize, take } from 'rxjs';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:resize)': 'onResize()',
  },
})
export class SettingsComponent implements OnInit {
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly displayNameInput =
    viewChild<ElementRef<HTMLInputElement>>('displayNameInput');

  protected readonly form = new FormGroup({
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

  private readonly teamName = signal('');
  private readonly weeklyHours = signal(32);
  protected readonly previewName = computed(
    () => this.teamName().trim() || 'Ваша команда',
  );
  protected readonly monthlyHours = computed(() => this.weeklyHours() * 4);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly message = signal('');
  protected readonly compact = signal(
    typeof window !== 'undefined' && window.innerWidth < 900,
  );

  ngOnInit(): void {
    this.server
      .getPreferences()
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((preferences) => {
        this.form.patchValue(preferences, { emitEvent: false });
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

    this.form.events
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.cdr.markForCheck());
  }

  protected onResize(): void {
    this.compact.set(window.innerWidth < 900);
  }

  protected focusName(): void {
    this.displayNameInput()?.nativeElement.focus();
  }

  protected save(): void {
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
