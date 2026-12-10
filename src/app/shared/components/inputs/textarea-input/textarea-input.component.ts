import { Component, Input, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormsModule, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-textarea-input',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './textarea-input.component.html',
  styleUrl: './textarea-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => TextareaInputComponent),
      multi: true
    }
  ]
})
export class TextareaInputComponent implements ControlValueAccessor {
  @Input() label: string = '';
  @Input() placeholder: string = '';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() rows: number = 4;
  @Input() maxLength: number | null = null;
  @Input() minLength: number | null = null;
  @Input() errorMessage: string = '';
  @Input() showError: boolean = false;
  @Input() helpText: string = '';
  @Input() resize: 'none' | 'both' | 'horizontal' | 'vertical' = 'vertical';
  @Input() showCharacterCount: boolean = false;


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

  onInput(event: Event): void {
    const target = event.target as HTMLTextAreaElement;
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
    const classes = ['form-textarea'];
    if (this.hasError) classes.push('textarea-error');
    if (this.disabled) classes.push('textarea-disabled');
    if (this.readonly) classes.push('textarea-readonly');
    return classes.join(' ');
  }

  get characterCount(): number {
    return this.value ? this.value.length : 0;
  }

  get remainingCharacters(): number {
    return this.maxLength ? this.maxLength - this.characterCount : 0;
  }

  get isOverLimit(): boolean {
    return this.maxLength ? this.characterCount > this.maxLength : false;
  }
}
