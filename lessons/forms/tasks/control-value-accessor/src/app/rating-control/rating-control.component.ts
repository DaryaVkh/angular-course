import { Component, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-rating-control',
  templateUrl: 'rating-control.component.html',
  styleUrls: ['rating-control.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RatingControlComponent),
      multi: true,
    },
  ],
})
export class RatingControlComponent implements ControlValueAccessor {
  protected readonly ratings = [1, 2, 3, 4, 5];
  protected value: number | null = null;
  protected disabled = false;

  private onChange: (value: string) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: string | null): void {
    this.value = value === null ? null : Number(value);
  }

  registerOnChange(callback: (value: string) => void): void {
    this.onChange = callback;
  }

  registerOnTouched(callback: () => void): void {
    this.onTouched = callback;
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  protected setRating(rating: number): void {
    if (this.disabled) {
      return;
    }

    this.value = rating;
    this.onChange(String(rating));
  }

  protected leaveRating(event: FocusEvent, group: HTMLElement): void {
    if (
      !(event.relatedTarget instanceof Node) ||
      !group.contains(event.relatedTarget)
    ) {
      this.onTouched();
    }
  }
}
