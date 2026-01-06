import {
  Directive,
  ElementRef,
  HostListener,
  Input,
  OnInit,
  Renderer2,
  forwardRef
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Directive({
  selector: '[appInput]',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputDirective),
      multi: true
    }
  ],
  standalone: true
})
export class InputDirective implements OnInit, ControlValueAccessor {

  // Input properties for customization
  @Input() inputType: 'text' | 'email' | 'password' | 'number' | 'tel' = 'text';
  @Input() placeholder: string = '';
  @Input() maxLength: number | null = null;
  @Input() minLength: number | null = null;
  @Input() pattern: string | null = null;
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() readonly: boolean = false;
  @Input() autocomplete: string = 'off';
  @Input() autofocus: boolean = false;
  @Input() spellcheck: boolean = false;
  @Input() tabindex: number = 0;

  // Validation states
  @Input() showValidation: boolean = true;
  @Input() validationClass: string = 'input-validation';

  // Styling properties
  @Input() inputClass: string = 'form-input';
  @Input() focusClass: string = 'input-focus';
  @Input() errorClass: string = 'input-error';
  @Input() successClass: string = 'input-success';

  // Private properties
  private _value: any = '';
  private _touched: boolean = false;
  private _focused: boolean = false;
  private _valid: boolean = true;
  private _errorMessage: string = '';

  // ControlValueAccessor callbacks
  private onChange = (value: any) => {};
  private onTouched = () => {};

  constructor(
    private elementRef: ElementRef,
    private renderer: Renderer2
  ) {}

  ngOnInit(): void {
    this.setupInput();
    this.applyStyles();
    this.setupValidation();
  }

  /**
   * Setup the input element with all necessary attributes
   */
  private setupInput(): void {
    const inputElement = this.elementRef.nativeElement;

    // Set input type
    this.renderer.setAttribute(inputElement, 'type', this.inputType);

    // Set other attributes
    if (this.placeholder) {
      this.renderer.setAttribute(inputElement, 'placeholder', this.placeholder);
    }

    if (this.maxLength) {
      this.renderer.setAttribute(inputElement, 'maxlength', this.maxLength.toString());
    }

    if (this.minLength) {
      this.renderer.setAttribute(inputElement, 'minlength', this.minLength.toString());
    }

    if (this.pattern) {
      this.renderer.setAttribute(inputElement, 'pattern', this.pattern);
    }

    if (this.required) {
      this.renderer.setAttribute(inputElement, 'required', '');
    }

    if (this.disabled) {
      this.renderer.setAttribute(inputElement, 'disabled', '');
    }

    if (this.readonly) {
      this.renderer.setAttribute(inputElement, 'readonly', '');
    }

    if (this.autocomplete) {
      this.renderer.setAttribute(inputElement, 'autocomplete', this.autocomplete);
    }

    if (this.autofocus) {
      this.renderer.setAttribute(inputElement, 'autofocus', '');
    }

    if (this.spellcheck) {
      this.renderer.setAttribute(inputElement, 'spellcheck', this.spellcheck.toString());
    }

    if (this.tabindex !== 0) {
      this.renderer.setAttribute(inputElement, 'tabindex', this.tabindex.toString());
    }
  }

  /**
   * Apply CSS classes and styles
   */
  private applyStyles(): void {
    const inputElement = this.elementRef.nativeElement;

    // Add base input class
    this.renderer.addClass(inputElement, this.inputClass);

    // Add validation class if enabled
    if (this.showValidation) {
      this.renderer.addClass(inputElement, this.validationClass);
    }
  }

  /**
   * Setup validation logic
   */
  private setupValidation(): void {
    if (this.showValidation) {
      this.validateInput();
    }
  }

  /**
   * Validate input based on current value and constraints
   */
  private validateInput(): void {
    const inputElement = this.elementRef.nativeElement;
    const value = inputElement.value;

    let isValid = true;
    let errorMessage = '';

    // Required validation
    if (this.required && (!value || value.trim() === '')) {
      isValid = false;
      errorMessage = 'This field is required';
    }

    // Length validation
    if (value && this.minLength && value.length < this.minLength) {
      isValid = false;
      errorMessage = `Minimum length is ${this.minLength} characters`;
    }

    if (value && this.maxLength && value.length > this.maxLength) {
      isValid = false;
      errorMessage = `Maximum length is ${this.maxLength} characters`;
    }

    // Pattern validation
    if (value && this.pattern) {
      const regex = new RegExp(this.pattern);
      if (!regex.test(value)) {
        isValid = false;
        errorMessage = 'Invalid format';
      }
    }

    // Type-specific validation
    if (value && this.inputType === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        isValid = false;
        errorMessage = 'Please enter a valid email address';
      }
    }

    if (value && this.inputType === 'number') {
      if (isNaN(Number(value))) {
        isValid = false;
        errorMessage = 'Please enter a valid number';
      }
    }

    // Update validation state
    this._valid = isValid;
    this._errorMessage = errorMessage;

    // Update visual state
    this.updateValidationStyles();
  }

  /**
   * Update visual styles based on validation state
   */
  private updateValidationStyles(): void {
    const inputElement = this.elementRef.nativeElement;

    // Remove existing validation classes
    this.renderer.removeClass(inputElement, this.errorClass);
    this.renderer.removeClass(inputElement, this.successClass);

    // Add appropriate validation class
    if (this._touched && this._value) {
      if (this._valid) {
        this.renderer.addClass(inputElement, this.successClass);
      } else {
        this.renderer.addClass(inputElement, this.errorClass);
      }
    }
  }

  // Host listeners for user interactions
  @HostListener('input', ['$event'])
  onInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this._value = value;
    this.onChange(value);
    this.validateInput();
  }

  @HostListener('blur')
  onBlur(): void {
    this._focused = false;
    this._touched = true;
    this.onTouched();
    this.updateValidationStyles();
  }

  @HostListener('focus')
  onFocus(): void {
    this._focused = true;
    this.renderer.addClass(this.elementRef.nativeElement, this.focusClass);
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    // Handle Enter key
    if (event.key === 'Enter') {
      event.preventDefault();
      this.elementRef.nativeElement.blur();
    }

    // Handle Escape key
    if (event.key === 'Escape') {
      event.preventDefault();
      this.elementRef.nativeElement.blur();
    }
  }

  // ControlValueAccessor implementation
  writeValue(value: any): void {
    this._value = value;
    this.renderer.setProperty(this.elementRef.nativeElement, 'value', value);
    this.validateInput();
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    if (isDisabled) {
      this.renderer.setAttribute(this.elementRef.nativeElement, 'disabled', '');
    } else {
      this.renderer.removeAttribute(this.elementRef.nativeElement, 'disabled');
    }
  }

  // Public methods for external access
  /**
   * Get current validation state
   */
  get isValid(): boolean {
    return this._valid;
  }

  /**
   * Get current error message
   */
  get errorMessage(): string {
    return this._errorMessage;
  }

  /**
   * Get current value
   */
  get value(): any {
    return this._value;
  }

  /**
   * Check if input has been touched
   */
  get isTouched(): boolean {
    return this._touched;
  }

  /**
   * Check if input is focused
   */
  get isFocused(): boolean {
    return this._focused;
  }

  /**
   * Focus the input element
   */
  focus(): void {
    this.elementRef.nativeElement.focus();
  }

  /**
   * Blur the input element
   */
  blur(): void {
    this.elementRef.nativeElement.blur();
  }

  /**
   * Clear the input value
   */
  clear(): void {
    this.writeValue('');
  }

  /**
   * Reset the input to its initial state
   */
  reset(): void {
    this._touched = false;
    this._focused = false;
    this._valid = true;
    this._errorMessage = '';
    this.updateValidationStyles();
  }
}
