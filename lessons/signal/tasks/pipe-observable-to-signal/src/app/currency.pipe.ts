import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currency',
})
export class CurrencyPipe implements PipeTransform {
  transform(price: number, symbol: string) {
    return `${price}${symbol}`;
  }
}
