import {
  ChangeDetectionStrategy,
  Component,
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

  /*
    Каждый раз, когда мы входим в effect, мы читаем сигналы (1 раз в запуск effect).
    Так как мы тыкаем один чекбокс за раз (условие станет true и дальше effect читать
    не пойдет из-за ||) - мы запоминаем только его и за остальными уже не следим: трушный первый
    не изменяется, а на остальные мы закрыли глаза.
    Как только первый отмеченный станет false - мы пойдем искать true-чекбоксы по условию дальше.
    Если все false - мы снова следим за всеми тремя. Поэтому после отжатия всех чекбоксов
    и нажатия на новый - алерт сработает опять и всё пойдет по кругу.
    А из-за того постоянно висящего true, на который мы подписаны (и который физически не трогаем,
    пока тыкаем другие сигналы), алерт не сработает - effect следит только за ним.
  */

  private previousCount = 0;

  constructor() {
    effect(() => {
      const countChecked = [this.drive(), this.ram(), this.gpu()].filter(x => x).length;
      if (this.previousCount < countChecked) {
        alert('Price increased!');
      }
      this.previousCount = countChecked;
    });
  }
}
