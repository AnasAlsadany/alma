import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomDatePickerComponent } from 'shared/components/inputs/custom-date-picker/custom-date-picker.component';
import {
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs';

export interface DateRangeValue {
  preset: string | number | null;
  from: string | null;
  to: string | null;
}

@Component({
  selector: 'app-date-range-filter',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CustomDatePickerComponent,
  ],
  templateUrl: './date-range-filter.component.html',
  styleUrl: './date-range-filter.component.css',
})
export class DateRangeFilterComponent {
  private translate = inject(TranslateService);

  @Input() selected: string | number | null = 'all';
  @Input() from: string | null = null; // ISO date (YYYY-MM-DD)
  @Input() to: string | null = null;   // ISO date (YYYY-MM-DD)
  @Input() presetOptions: SelectOption[] | null = null;
  @Output() rangeChange = new EventEmitter<DateRangeValue>();

  showCustomRange = false;

  get options(): SelectOption[] {
    return this.presetOptions?.length ? this.presetOptions : [
      { value: 'all', label: this.translate.instant('ALL_TIME') },
      { value: '7', label: this.translate.instant('LAST_7_DAYS') },
      { value: '14', label: this.translate.instant('LAST_14_DAYS') },
      { value: '30', label: this.translate.instant('LAST_30_DAYS') },
      { value: 'custom', label: this.translate.instant('CUSTOM_RANGE') },
    ];
  }

  get placeholder(): string {
    return this.translate.instant('DATE_RANGE');
  }

  onPresetChange(val: string | number | (string | number)[]): void {
    const value = Array.isArray(val) ? val[0] : val;
    this.selected = value ?? 'all';

    const normalizedValue = String(value);
    if (normalizedValue === 'custom' || normalizedValue === 'custom_range') {
      this.showCustomRange = true;
      this.emitRange();
      return;
    }

    this.showCustomRange = false;
    const apiPeriodDays = normalizedValue.match(/^last_(\d+)_days$/)?.[1];
    const days = Number(apiPeriodDays ?? value);
    if (!isNaN(days) && days > 0) {
      const now = new Date();
      const from = new Date(now);
      from.setDate(now.getDate() - days + 1);
      this.from = from.toISOString().split('T')[0];
      this.to = now.toISOString().split('T')[0];
    } else {
      // "all" or invalid preset → clear range
      this.from = null;
      this.to = null;
    }
    this.emitRange();
  }

  onFromChange(date: Date | null): void {
    this.from = date ? date.toISOString().split('T')[0] : null;
    this.emitRange();
  }

  onToChange(date: Date | null): void {
    this.to = date ? date.toISOString().split('T')[0] : null;
    this.emitRange();
  }

  private emitRange(): void {
    this.rangeChange.emit({
      preset: this.selected ?? null,
      from: this.from,
      to: this.to,
    });
  }
}

