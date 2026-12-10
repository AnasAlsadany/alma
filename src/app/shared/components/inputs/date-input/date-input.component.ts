import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-date-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './date-input.component.html',
  styleUrl: './date-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DateInputComponent),
      multi: true
    }
  ]
})
export class DateInputComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() placeholder: string = '';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() errorMessage: string = '';
  @Input() showError: boolean = false;
  @Input() helpText: string = '';
  @Input() minDate: string | null = null;
  @Input() maxDate: string | null = null;
  @Input() format: 'date' | 'datetime-local' | 'month' | 'week' = 'date';
  @Input() showCalendarIcon: boolean = true;

  value: string = '';
  touched: boolean = false;

  // ControlValueAccessor implementation
  onChange = (value: string) => {};
  onTouched = () => {};

  writeValue(value: string): void {
    this.value = value || '';
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onDateInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
  }

  onBlur(): void {
    this.touched = true;
    this.onTouched();
  }

  get hasError(): boolean {
    return this.showError && !!this.errorMessage;
  }

  get inputClasses(): string {
    const classes = ['form-date'];
    if (this.hasError) classes.push('date-error');
    if (this.disabled) classes.push('date-disabled');
    if (this.readonly) classes.push('date-readonly');
    return classes.join(' ');
  }

  get today(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  get formattedValue(): string {
    if (!this.value) return '';

    try {
      const date = new Date(this.value);
      if (isNaN(date.getTime())) return this.value;

      switch (this.format) {
        case 'date':
          return date.toISOString().split('T')[0];
        case 'datetime-local':
          return date.toISOString().slice(0, 16);
        case 'month':
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        case 'week':
          const weekNumber = this.getWeekNumber(date);
          return `${date.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
        default:
          return this.value;
      }
    } catch {
      return this.value;
    }
  }

  private getWeekNumber(date: Date): number {
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  }
}
