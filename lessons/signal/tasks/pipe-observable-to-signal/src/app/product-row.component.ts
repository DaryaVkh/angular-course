import {
  ChangeDetectionStrategy,
  Component,
  effect,
  inject,
  input,
} from '@angular/core';
import { CurrencyPipe } from './currency.pipe';
import { CurrencyService } from './currency.service';
import { Product } from './product.model';

@Component({
  selector: 'tr[product-row]',
  template: `
    <td>{{ product().name }}</td>
    <td>{{ product().priceA | currency: symbol() }}</td>
    <td>{{ product().priceB | currency: symbol() }}</td>
    <td>{{ product().priceC | currency: symbol() }}</td>
  `,
  imports: [ CurrencyPipe ],
  providers: [CurrencyService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRowComponent {
  currencyService = inject(CurrencyService);
  product = input.required<Product>();

  protected symbol = this.currencyService.symbol;

  constructor() {
    effect(() => this.currencyService.updateCode(this.product().currencyCode));
  }
}
