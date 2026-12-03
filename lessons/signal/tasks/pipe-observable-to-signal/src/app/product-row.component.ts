import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import { CurrencyPipe } from './currency.pipe';
import { CurrencyService } from './currency.service';
import { Product } from './product.model';

@Component({
  selector: 'tr[product-row]',
  template: `
    <td>{{ product().name }}</td>
    <td>{{ product().priceA | currency: currencyService.symbol() }}</td>
    <td>{{ product().priceB | currency: currencyService.symbol() }}</td>
    <td>{{ product().priceC | currency: currencyService.symbol() }}</td>
    <td><button (click)="setCurrencyCodeDollar()">USD</button></td>
  `,
  imports: [CurrencyPipe],
  providers: [CurrencyService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRowComponent {
  readonly product = input.required<Product>();

  currencyService = inject(CurrencyService);

  setCurrencyCodeDollar() {
    this.currencyService.updateCode('USD');
  }

  constructor() {
    effect(() => {
      const product = this.product();
      untracked(() => this.currencyService.updateCode(product.currencyCode));
    });
  }
}
