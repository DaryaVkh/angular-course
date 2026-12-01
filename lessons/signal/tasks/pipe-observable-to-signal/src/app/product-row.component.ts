import {
  ChangeDetectionStrategy,
  Component,
  computed,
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
  imports: [CurrencyPipe],
  providers: [CurrencyService],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductRowComponent {
  product = input.required<Product>();

  private currencyService = inject(CurrencyService);
  protected symbol = computed(() =>
    this.currencyService.symbolOf(this.product().currencyCode),
  );
}
