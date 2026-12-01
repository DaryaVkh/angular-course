import {
  ChangeDetectionStrategy,
  Component,
  computed,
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

  extrasCount = computed(
    () => [this.drive(), this.ram(), this.gpu()].filter(Boolean).length,
  );

  constructor() {
    /*
      effect() отслеживает только те сигналы, которые реально прочитаны во время последнего прогона.
      В выражении this.drive() || this.ram() || this.gpu() из-за ||, как только drive() становится true,
      ram() и gpu() не вычисляются и выпадают из списка зависимостей эффекта
      поэтому клики по ним перестают запускать effect()
    */
    let previousCount = 0;
    effect(() => {
      const currentCount = this.extrasCount();
      if (currentCount > previousCount) {
        alert('Price increased!');
      }
      previousCount = currentCount;
    });
  }
}
