import {
  Component,
  Input,
  Output,
  inject,
  forwardRef,
  HostListener,
  ElementRef,
  EventEmitter,
  OnChanges,
  SimpleChanges,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  FormsModule,
  NG_VALUE_ACCESSOR,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  group?: string;
}

export type SelectValue = string | number | (string | number)[];

@Component({
  selector: 'app-select-input',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './select-input.component.html',
  styleUrls: ['./select-input.component.css'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectInputComponent),
      multi: true,
    },
  ],
})
export class SelectInputComponent implements ControlValueAccessor, OnChanges {
  private readonly cdr = inject(ChangeDetectorRef);

  @Input() label: string = '';
  /** Translation key (use `| translate` in the template, not on this binding). */
  @Input() placeholder: string = 'SELECT';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() options: SelectOption[] = [];
  @Input() errorMessage: string = '';
  @Input() showError: boolean = false;
  @Input() helpText: string = '';
  @Input() multiple: boolean = false;
  @Input() searchable: boolean = false;
  @Input() clearable: boolean = false;
  @Input() customStyle: boolean = false;
  /** When true + multiple: show "FirstLabel +N" instead of full tags (search-bar friendly) */
  @Input() compactSelectedDisplay: boolean = false;
  /** When true: render options as checkboxes, select/unselect without closing dropdown */
  @Input() checkboxOptions: boolean = false;

  @Output() valueChange = new EventEmitter<SelectValue>();
  @Output() searchChange = new EventEmitter<string>();

  value: SelectValue = '';
  touched: boolean = false;
  isOpen: boolean = false;
  searchTerm: string = '';

  // ControlValueAccessor implementation
  onChange = (value: SelectValue) => {};
  onTouched = () => {};

  constructor(private elementRef: ElementRef ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['options'] && this.value !== '' && this.value != null) {
      this.cdr.markForCheck();
    }
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    // Delay so option click is processed first (e.g. when inside modal)
    setTimeout(() => {
      if (!this.elementRef.nativeElement.contains(event.target)) {
        this.isOpen = false;
      }
    }, 0);
  }

  writeValue(value: SelectValue): void {
    if (this.multiple) {
      // Ensure value is an array and remove duplicates
      if (Array.isArray(value)) {
        // Remove duplicates using Set with string comparison
        const uniqueValues = Array.from(
          new Set(value.map((v) => String(v)))
        ).map((v) => {
          // Try to preserve original type (number if possible)
          const numValue = Number(v);
          return !isNaN(numValue) && v === String(numValue) ? numValue : v;
        });
        this.value = uniqueValues;
      } else {
        this.value = [];
      }
    } else {
      this.value = value || '';
    }
  }

  registerOnChange(fn: (value: SelectValue) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  // Method to mark the component as touched (for form validation)
  markAsTouched(): void {
    this.touched = true;
    this.onTouched();
  }

  onSelectionChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    if (this.multiple) {
      const selectedOptions = Array.from(target.selectedOptions).map(
        (option) => option.value
      );
      // Remove duplicates using Set with string comparison
      const uniqueValues = Array.from(
        new Set(selectedOptions.map((v) => String(v)))
      ).map((v) => {
        // Try to preserve original type (number if possible)
        const numValue = Number(v);
        return !isNaN(numValue) && v === String(numValue) ? numValue : v;
      });
      this.value = uniqueValues;
    } else {
      this.value = target.value;
    }
    this.onChange(this.value);
    this.valueChange.emit(this.value);
  }

  onBlur(): void {
    this.touched = true;
    this.onTouched();
  }

  onFocus(): void {
    // Only open dropdown for custom select
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value;
    this.searchChange.emit(this.searchTerm);
  }

  onSearchFocus(): void {
    this.isOpen = true;
  }

  onSearchBlur(): void {
    // Keep dropdown open when clicking on options
    setTimeout(() => {
      if (!this.isOpen) {
        this.isOpen = false;
      }
    }, 150);
  }

  selectOption(option: SelectOption): void {
    if (this.disabled || option.disabled) return;

    if (this.multiple) {
      if (Array.isArray(this.value)) {
        // Use string comparison to handle both string and number values
        const isSelected = this.value.some(
          (v) => String(v) === String(option.value)
        );
        if (isSelected) {
          // Remove the option if already selected
          this.value = this.value.filter(
            (v) => String(v) !== String(option.value)
          );
        } else {
          // Add the option if not selected (prevent duplicates)
          this.value = [...this.value, option.value];
        }
      } else {
        this.value = [option.value];
      }
    } else {
      this.value = option.value;
      this.isOpen = false;
      this.searchTerm = '';
    }

    this.onChange(this.value);
    this.valueChange.emit(this.value);
    this.onTouched();
  }

  isOptionSelected(option: SelectOption): boolean {
    if (this.multiple && Array.isArray(this.value)) {
      return this.value.some((val) => String(val) === String(option.value));
    }
    return String(this.value) === String(option.value);
  }

  toggleDropdown(): void {
    if ((this.searchable || this.customStyle) && !this.disabled) {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.searchTerm = '';
      }
    }
  }

  get hasError(): boolean {
    return this.showError && !!this.errorMessage;
  }

  get inputClasses(): string {
    const classes = ['form-select'];
    if (this.hasError) classes.push('select-error');
    if (this.disabled) classes.push('select-disabled');
    return classes.join(' ');
  }

  get filteredOptions(): SelectOption[] {
    if (!this.searchable || !this.searchTerm) {
      return this.options;
    }
    return this.options.filter((option) =>
      option.label.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
  }

  trackOptionValue(_index: number, option: SelectOption): string | number {
    return option.value;
  }

  /** Selected option label(s); empty string when showing placeholder. */
  get selectedDisplayLabel(): string {
    if (this.multiple && Array.isArray(this.value)) {
      if (this.value.length === 0) {
        return '';
      }
      if (this.value.length === 1) {
        const firstValue = this.value[0];
        const option = this.options.find(
          (opt) => String(opt.value) === String(firstValue),
        );
        return option ? option.label : '';
      }
      if (this.compactSelectedDisplay) {
        return this.compactDisplayValue;
      }
      return `${this.value.length} items selected`;
    }

    if (!this.value) {
      return '';
    }
    const option = this.options.find(
      (opt) => String(opt.value) === String(this.value),
    );
    return option ? option.label : '';
  }

  get hasSelectedDisplayLabel(): boolean {
    return this.selectedDisplayLabel.length > 0;
  }

  /** "FirstLabel +N" format for compact multi-select display */
  get compactDisplayValue(): string {
    if (!this.multiple || !Array.isArray(this.value) || this.value.length === 0) {
      return '';
    }
    const firstValue = this.value[0];
    const option = this.options.find(
      (opt) => String(opt.value) === String(firstValue),
    );
    const firstLabel = option ? option.label : String(firstValue);
    const restCount = this.value.length - 1;
    return restCount > 0 ? `${firstLabel} +${restCount}` : firstLabel;
  }

  /** Whether to show compact display (tags hidden) vs full tags */
  get useCompactDisplay(): boolean {
    return (
      this.compactSelectedDisplay &&
      this.multiple &&
      Array.isArray(this.value) &&
      this.value.length >= 1
    );
  }

  clearSelection(): void {
    this.value = this.multiple ? [] : '';
    this.onChange(this.value);
    this.valueChange.emit(this.value);
    this.onTouched();
    this.searchTerm = '';
  }

  getOptionLabel(value: string | number): string {
    const option = this.options.find(
      (opt) => String(opt.value) === String(value)
    );
    return option ? option.label : String(value);
  }

  removeTag(event: Event, index: number): void {
    event.stopPropagation(); // Prevent dropdown from opening
    if (this.disabled) return;
    if (this.multiple && Array.isArray(this.value)) {
      const newValue = [...this.value];
      newValue.splice(index, 1);
      this.value = newValue;
      this.onChange(this.value);
      this.onTouched();
    }
  }

  isValueArray(): boolean {
    return Array.isArray(this.value);
  }

  getValueLength(): number {
    return Array.isArray(this.value) ? this.value.length : 0;
  }

  getValueArray(): (string | number)[] {
    return Array.isArray(this.value) ? this.value : [];
  }
}
