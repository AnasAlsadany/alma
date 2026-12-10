import { Component, Input, Output, EventEmitter, forwardRef, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-toggle-input',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './toggle-input.component.html',
  styleUrl: './toggle-input.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ToggleInputComponent),
      multi: true
    }
  ]
})
export class ToggleInputComponent implements ControlValueAccessor, OnInit, OnDestroy {
  private readonly translate = inject(TranslateService);
  private langChangeSub?: Subscription;

  readonly isRtl = signal(
    (this.translate.currentLang || this.translate.defaultLang || 'en') === 'ar'
  );

  @Input() label: string = '';
  @Input() disabled: boolean = false;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';

  @Output() valueChange = new EventEmitter<boolean>();

  value: boolean = false;
  touched: boolean = false;

  ngOnInit(): void {
    this.langChangeSub = this.translate.onLangChange.subscribe(({ lang }) => {
      this.isRtl.set(lang === 'ar');
    });
  }

  ngOnDestroy(): void {
    this.langChangeSub?.unsubscribe();
  }

  // ControlValueAccessor implementation
  onChange = (value: boolean) => {};
  onTouched = () => {};

  writeValue(value: boolean): void {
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

  onToggle(): void {
    if (!this.disabled) {
      this.value = !this.value;
      this.onChange(this.value);
      this.valueChange.emit(this.value);
      this.touched = true;
      this.onTouched();
    }
  }

  get toggleClasses(): string {
    const classes = ['toggle-switch'];
    if (this.size) classes.push(`toggle-${this.size}`);
    if (this.value) classes.push('checked');
    if (this.disabled) classes.push('disabled');
    return classes.join(' ');
  }
}
