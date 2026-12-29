import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-personal-plan',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <section class="panel">
      <p class="eyebrow">ЛИЧНОЕ ПЛАНИРОВАНИЕ</p>
      <div class="capacity-inputs">
        <label>
          Недель
          <select [ngModel]="weeks()" (ngModelChange)="weeks.set($event)">
            <option [ngValue]="1">1</option>
            <option [ngValue]="2">2</option>
            <option [ngValue]="4">4</option>
            <option [ngValue]="8">8</option>
          </select>
        </label>
        <span>×</span>
        <label>
          Часов в неделю
          <input
            type="number"
            min="1"
            max="80"
            required
            [(ngModel)]="weeklyHours" />
        </label>
        <span>=</span>
        @if (plannedCapacity() !== null) {
          <strong>{{ plannedCapacity() }} ч</strong>
        } @else {
          <span class="form-error" role="alert">Укажите от 1 до 80 часов</span>
        }
      </div>
    </section>
  `,
})
export class PersonalPlanComponent {
  readonly initialWeeklyHours = input.required<number>();
  protected readonly weeks = signal(4);
  protected readonly weeklyHours = linkedSignal<number | null>(() =>
    this.initialWeeklyHours(),
  );
  protected readonly plannedCapacity = computed(() => {
    const hours = this.weeklyHours();
    return hours !== null && hours >= 1 && hours <= 80
      ? this.weeks() * hours
      : null;
  });
}
