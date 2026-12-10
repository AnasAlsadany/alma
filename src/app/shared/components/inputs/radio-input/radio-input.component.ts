import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

export interface RadioOption {
  value: string | number;
  label: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-radio-input',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './radio-input.component.html',
  styleUrl: './radio-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => RadioInputComponent),
      multi: true
    }
  ]
})
export class RadioInputComponent implements ControlValueAccessor {
  @Input() options: RadioOption[] = [];
  @Input() disabled: boolean = false;
  @Input() name: string = 'radio-group';
  @Input() direction: 'horizontal' | 'vertical' = 'horizontal';

  @Output() valueChange = new EventEmitter<string | number>();

  value: string | number = '';
  touched: boolean = false;

  // ControlValueAccessor implementation
  onChange = (value: string | number) => {};
  onTouched = () => {};

  writeValue(value: string | number): void {
    this.value = value;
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

  onRadioChange(selectedValue: string | number): void {
    if (this.disabled || this.value === selectedValue) {
      return;
    }
    this.value = selectedValue;
    this.onChange(this.value);
    this.valueChange.emit(this.value);
    this.touched = true;
    this.onTouched();
  }

  isSelected(optionValue: string | number): boolean {
    return this.value === optionValue;
  }
}
