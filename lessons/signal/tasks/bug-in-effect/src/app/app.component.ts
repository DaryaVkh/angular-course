import {
  ChangeDetectionStrategy,
  Component, computed,
  effect,
  model,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  template: `
    <section class="flex gap-5">
      <p>MacBook</p>
      <p>1999,99 €</p>
    </section>

    <section>
      <p>Extras:</p>

      <div>
        <input type="checkbox" [(ngModel)]="drive" />
        +500 GB drive-space
      </div>
      <div>
        <input type="checkbox" [(ngModel)]="ram" />
        +4 GB RAM
      </div>
      <div>
        <input type="checkbox" [(ngModel)]="gpu" />
        Better GPU
      </div>
    </section>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  drive = model(false);
  ram = model(false);
  gpu = model(false);
  protected selectedCount = computed(
    () => [this.drive(), this.ram(), this.gpu()].filter(Boolean).length,
  );

  constructor() {
    /*
      Мы выбираем первый чекбокс, но оператор || следующие два не проверяет, из-за этого эффект не реагирует на их изменения
      Для решения можем использовать computed - внутри него читаем все три сигнала и считаем выбранные опции, чтобы учитывать каждый чекбокс
    */
    let prevCount = 0;
    effect(() => {
      const currentCount = this.selectedCount();
      if (currentCount > prevCount) {
        alert('Price increased!');
      }
      prevCount = currentCount;
    });
  }
}
