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
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { map, tap } from 'rxjs';
import { MockServerService } from '../../services/mock-server.service';

@Component({
  selector: 'app-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './settings.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsComponent implements OnInit {
  private readonly server = inject(MockServerService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly displayNameInput =
    viewChild.required<ElementRef<HTMLInputElement>>('displayNameInput');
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
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly message = signal('');
  protected readonly compact = signal(false);
  private readonly formValue = toSignal(
    this.form.valueChanges.pipe(
      map(() => this.form.getRawValue()),
      tap(() => this.message.set('')),
    ),
    { initialValue: this.form.getRawValue() },
  );
  protected readonly previewName = computed(
    () => this.formValue().teamName.trim() || 'Ваша команда',
  );
  protected readonly monthlyHours = computed(
    () => this.formValue().weeklyHours * 4,
  );

  constructor() {
    if (typeof window !== 'undefined') {
      const onResize = () => this.compact.set(window.innerWidth < 900);
      onResize();
      window.addEventListener('resize', onResize);
      this.destroyRef.onDestroy(() =>
        window.removeEventListener('resize', onResize),
      );
    }
  }

  ngOnInit(): void {
    this.server
      .getPreferences()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((preferences) => {
        this.form.patchValue(preferences);
        this.loading.set(false);
      });
  }

  focusName(): void {
    this.displayNameInput().nativeElement.focus();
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
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.saving.set(false);
        this.message.set('Настройки сохранены');
      });
  }
}
