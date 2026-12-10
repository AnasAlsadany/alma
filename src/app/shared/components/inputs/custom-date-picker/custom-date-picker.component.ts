import { Component, Input, Output, EventEmitter, forwardRef, OnInit, ChangeDetectorRef, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-custom-date-picker',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-date-picker.component.html',
  styleUrl: './custom-date-picker.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => CustomDatePickerComponent),
      multi: true
    }
  ]
})
export class CustomDatePickerComponent implements ControlValueAccessor, OnInit {
  @Input() label: string = '';
  @Input() placeholder: string = 'Select date';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() errorMessage: string = '';
  @Input() showError: boolean = false;
  @Input() helpText: string = '';
  @Input() minDate: Date | null = null;
  @Input() maxDate: Date | null = null;

  @Output() dateChange = new EventEmitter<Date | null>();

  value: Date | null = null;
  displayValue: string = '';
  isOpen: boolean = false;
  currentMonth: number = new Date().getMonth();
  currentYear: number = new Date().getFullYear();
  touched: boolean = false;
  showYearSelector: boolean = false;
  yearRangeStart: number = 0;
  yearRangeEnd: number = 0;

  // ControlValueAccessor implementation
  onChange = (value: Date | null) => {};
  onTouched = () => {};

  constructor(private cdr: ChangeDetectorRef, private elementRef: ElementRef) {}

  ngOnInit(): void {
    if (this.value) {
      this.currentMonth = this.value.getMonth();
      this.currentYear = this.value.getFullYear();
    } else {
      // Initialize calendar to current month/year but don't set a value
      const today = new Date();
      this.currentMonth = today.getMonth();
      this.currentYear = today.getFullYear();
      // Don't set value or call onChange - let the user select a date
    }
    // Initialize calendar days and year range
    this.generateCalendarDays();
    this.initializeYearRange();
  }

  writeValue(value: Date | string | null): void {
    // Convert string to Date if needed
    let newValue: Date | null = null;
    if (typeof value === 'string' && value) {
      const dateObj = new Date(value);
      newValue = isNaN(dateObj.getTime()) ? null : dateObj;
    } else if (value instanceof Date) {
      newValue = value;
    } else {
      newValue = null;
    }

    // Only update if the value actually changed
    if (this.value !== newValue) {
      this.value = newValue;
      this.updateDisplayValue();
      if (this.value) {
        this.currentMonth = this.value.getMonth();
        this.currentYear = this.value.getFullYear();
      }
      // Update calendar when value changes
      this.generateCalendarDays();
    }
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

  toggleCalendar(): void {
    if (!this.disabled) {
      this.isOpen = !this.isOpen;
      if (this.isOpen) {
        this.touched = true;
        this.onTouched();
      } else {
        this.showYearSelector = false;
      }
    }
  }

  selectDate(date: Date): void {
    // Normalize date to noon local time to avoid timezone issues
    // This prevents the date from shifting to the previous day when converted to UTC
    const normalizedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0);
    this.value = normalizedDate;
    this.updateDisplayValue();
    this.onChange(this.value);
    this.dateChange.emit(this.value);
    this.isOpen = false;
    this.showYearSelector = false;
    this.touched = true;
    this.onTouched();
    this.cdr.detectChanges();
  }

  resetToDefaultDate(): void {
    // Clear the date value
    this.value = null;
    const today = new Date();
    this.currentMonth = today.getMonth();
    this.currentYear = today.getFullYear();
    this.updateDisplayValue();
    this.onChange(this.value);
    this.dateChange.emit(this.value);
    this.cdr.detectChanges();
  }

  // Keep clearDate method for backward compatibility
  clearDate(): void {
    this.resetToDefaultDate();
  }

  private updateDisplayValue(): void {
    this.displayValue = this.formatDate(this.value);
  }

  private formatDate(date: Date | string | null): string {
    if (!date) return '';

    let dateObj: Date;
    if (typeof date === 'string') {
      dateObj = new Date(date);
    } else {
      dateObj = date;
    }

    // Check if the date is valid
    if (isNaN(dateObj.getTime())) {
      return '';
    }

    const day = String(dateObj.getDate()).padStart(2, '0');
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = dateObj.getFullYear();
    return `${day}/${month}/${year}`;
  }

  // Calendar navigation
  previousMonth(): void {
    const oldMonth = this.currentMonth;
    const oldYear = this.currentYear;

    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear--;
    } else {
      this.currentMonth--;
    }

    // Only regenerate if month/year actually changed
    if (oldMonth !== this.currentMonth || oldYear !== this.currentYear) {
      this.generateCalendarDays();
      this.cdr.detectChanges();
    }
  }

  nextMonth(): void {
    const oldMonth = this.currentMonth;
    const oldYear = this.currentYear;

    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear++;
    } else {
      this.currentMonth++;
    }

    // Only regenerate if month/year actually changed
    if (oldMonth !== this.currentMonth || oldYear !== this.currentYear) {
      this.generateCalendarDays();
      this.cdr.detectChanges();
    }
  }

  // Year navigation
  previousYear(): void {
    this.currentYear--;
    this.generateCalendarDays();
    this.cdr.detectChanges();
  }

  nextYear(): void {
    this.currentYear++;
    this.generateCalendarDays();
    this.cdr.detectChanges();
  }

  // Year selector
  toggleYearSelector(): void {
    this.showYearSelector = !this.showYearSelector;
    if (this.showYearSelector) {
      this.initializeYearRange();
    }
  }

  initializeYearRange(): void {
    // Center the year range around current year
    const centerYear = this.currentYear;
    this.yearRangeStart = centerYear - 6;
    this.yearRangeEnd = centerYear + 5;
  }

  get availableYears(): number[] {
    const years: number[] = [];
    for (let year = this.yearRangeStart; year <= this.yearRangeEnd; year++) {
      years.push(year);
    }
    return years;
  }

  selectYear(year: number): void {
    this.currentYear = year;
    this.showYearSelector = false;
    this.generateCalendarDays();
    this.cdr.detectChanges();
  }

  previousYearRange(): void {
    this.yearRangeStart -= 12;
    this.yearRangeEnd -= 12;
  }

  nextYearRange(): void {
    this.yearRangeStart += 12;
    this.yearRangeEnd += 12;
  }

  // Calendar generation
  get monthNames(): string[] {
    return [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
  }

  get dayNames(): string[] {
    return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  }

  private _calendarDays: (Date | null)[] = [];

  get calendarDays(): (Date | null)[] {
    return this._calendarDays;
  }

  private generateCalendarDays(): void {
    const days: (Date | null)[] = [];
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    for (let i = 0; i < 42; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);

      if (date.getMonth() === this.currentMonth) {
        days.push(date);
      } else {
        days.push(null);
      }
    }

    this._calendarDays = days;
  }

  isDateSelected(date: Date): boolean {
    if (!this.value || !date) return false;
    return date.toDateString() === this.value.toDateString();
  }

  isDateDisabled(date: Date): boolean {
    if (!date) return true;

    if (this.minDate && date < this.minDate) return true;
    if (this.maxDate && date > this.maxDate) return true;

    return false;
  }

  isToday(date: Date): boolean {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }

  get hasError(): boolean {
    return this.showError && !!this.errorMessage;
  }

  get inputClasses(): string {
    const classes = ['custom-date-input'];
    if (this.hasError) classes.push('error');
    if (this.disabled) classes.push('disabled');
    return classes.join(' ');
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;
    const datePickerElement = this.elementRef.nativeElement;

    // Check if the click is outside the date picker component
    if (!datePickerElement.contains(target)) {
      this.closeDatePicker();
    }
  }

  @HostListener('document:focusin', ['$event'])
  onDocumentFocus(event: Event): void {
    const target = event.target as HTMLElement;
    const datePickerElement = this.elementRef.nativeElement;

    // Check if focus moved to an element outside the date picker
    if (!datePickerElement.contains(target)) {
      this.closeDatePicker();
    }
  }

  private closeDatePicker(): void {
    if (this.isOpen) {
      this.isOpen = false;
      this.showYearSelector = false;
      this.onTouched();
      this.cdr.detectChanges();
    }
  }
}
