import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  disabled,
  form,
  FormField,
  FormRoot,
  max,
  maxLength,
  min,
  pattern,
  required,
} from '@angular/forms/signals';
import { firstValueFrom, take } from 'rxjs';
import { Preferences } from '../preferences.model';
import { PreferencesService } from '../preferences.service';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  imports: [FormField, FormRoot],
})
export class SettingsComponent {
  private readonly preferencesService = inject(PreferencesService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly lastSaved = signal<Preferences | null>(null);
  displayNameInput = viewChild<ElementRef<HTMLInputElement>>('displayName');

  preferencesRemote = toSignal(
    this.preferencesService.getPreferences().pipe(take(1)),
  );
  preferencesModel = linkedSignal<Preferences>(
    () =>
      this.preferencesRemote() ?? {
        teamName: '',
        displayName: '',
        weeklyHours: 32,
        digest: true,
      },
  );

  preferencesForm = form(
    this.preferencesModel,
    (fieldPath) => {
      disabled(fieldPath, ({ state }) => state.submitting());

      required(fieldPath.teamName, { message: 'Название команды обязательно' });
      maxLength(fieldPath.teamName, 80, {
        message: 'Название команды не может превышать 80 символов',
      });
      pattern(fieldPath.teamName, /\S/, {
        message: 'Название команды не должно состоять из пробелов',
      });

      required(fieldPath.displayName, { message: 'Имя обязательно' });
      maxLength(fieldPath.displayName, 80, {
        message: 'Имя не может превышать 80 символов',
      });
      pattern(fieldPath.displayName, /\S/, {
        message: 'Имя не должно состоять из пробелов',
      });

      required(fieldPath.weeklyHours, {
        message: 'Укажите количество рабочих часов в неделю',
      });
      min(fieldPath.weeklyHours, 1, {
        message: 'Рабочих часов в неделю не может быть меньше 1',
      });
      max(fieldPath.weeklyHours, 80, {
        message: 'Рабочих часов в неделю не может быть больше 80',
      });
    },
    { submission: { action: () => this.save() } },
  );

  monthlyHours = computed(() => this.preferencesForm.weeklyHours().value() * 4);
  previewName = computed(
    () => this.preferencesForm.teamName().value().trim() || 'Ваша команда',
  );

  message = computed(() =>
    this.lastSaved() === this.preferencesModel() ? 'Настройки сохранены' : '',
  );

  focusName(): void {
    this.displayNameInput()?.nativeElement.focus();
  }

  private async save(): Promise<void> {
    const draft = this.preferencesModel();
    const saved = await firstValueFrom(
      this.preferencesService
        .savePreferences(draft)
        .pipe(takeUntilDestroyed(this.destroyRef)),
      { defaultValue: null },
    );
    if (saved) {
      this.lastSaved.set(draft);
    }
  }
}
