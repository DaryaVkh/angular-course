import {
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-personal-plan',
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
            [ngModel]="weeklyHours()"
            (ngModelChange)="weeklyHours.set($event || 1)" />
        </label>
        <span>=</span>
        <strong>{{ plannedCapacity() }} ч</strong>
      </div>
    </section>
  `,
})
export class PersonalPlanComponent {
  readonly initialWeeklyHours = input.required<number>();
  protected readonly weeks = signal(4);
  protected readonly weeklyHours = linkedSignal(() =>
    this.initialWeeklyHours(),
  );
  protected readonly plannedCapacity = computed(
    () => this.weeks() * this.weeklyHours(),
  );
}
