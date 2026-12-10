import { ChangeDetectionStrategy, Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

import {
  InputTextComponent,
  SelectInputComponent,
  SelectOption,
} from 'shared/components/inputs';

@Component({
  selector: 'app-allbooking-list-filters',
  standalone: true,
  imports: [TranslateModule, FormsModule, SelectInputComponent, InputTextComponent],
  templateUrl: './allbooking-list-filters.component.html',
  styleUrl: './allbooking-list-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AllbookingListFiltersComponent {
  readonly showOptions = input.required<SelectOption[]>();
  readonly serviceOptions = input.required<SelectOption[]>();
  readonly tripStatusOptions = input.required<SelectOption[]>();
  readonly bookingTypeOptions = input.required<SelectOption[]>();

  readonly selectedShowEntries = model.required<number>();
  readonly selectedServiceType = model<string>('all');
  readonly selectedStatus = model<string>('all');
  readonly selectedBookingType = model<string>('all');

  readonly showEntriesChange = output<number>();
  readonly serviceTypeChange = output<string>();
  readonly statusChange = output<string>();
  readonly bookingTypeChange = output<string>();
  readonly searchChange = output<string>();

  onShowEntriesChange(event: string | number | (string | number)[]): void {
    const pageSize = Array.isArray(event) ? Number(event[0]) : Number(event);
    this.selectedShowEntries.set(pageSize);
    this.showEntriesChange.emit(pageSize);
  }

  onServiceChange(event: string | number | (string | number)[]): void {
    const value = this.toFilterValue(event);
    this.selectedServiceType.set(value);
    this.serviceTypeChange.emit(value);
  }

  onStatusChange(event: string | number | (string | number)[]): void {
    const value = this.toFilterValue(event);
    this.selectedStatus.set(value);
    this.statusChange.emit(value);
  }

  onBookingTypeChange(event: string | number | (string | number)[]): void {
    const value = this.toFilterValue(event);
    this.selectedBookingType.set(value);
    this.bookingTypeChange.emit(value);
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement)?.value ?? '';
    this.searchChange.emit(value);
  }

  private toFilterValue(event: string | number | (string | number)[]): string {
    const raw = Array.isArray(event) ? event[0] : event;
    return String(raw);
  }
}
