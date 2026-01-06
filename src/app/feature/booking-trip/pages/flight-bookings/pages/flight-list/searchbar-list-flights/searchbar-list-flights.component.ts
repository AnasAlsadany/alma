import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CustomDatePickerComponent } from 'src/app/shared/components/inputs/custom-date-picker/custom-date-picker.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-searchbar-list-flights',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, InputTextComponent, SelectInputComponent, CustomDatePickerComponent],
  templateUrl: './searchbar-list-flights.component.html',
  styleUrls: ['./searchbar-list-flights.component.css']
})
export class SearchbarListFlightsComponent {
  // PARENT CAN SET INITIAL VALUES
  @Input() tripType: string = 'One Way';
  @Input() from: string = 'Jeddah';
  @Input() to: string = 'Dubai';
  @Input() departureDate: string | Date = '2025-06-22';
  @Input() returnDate: string | Date | null = null;
  @Input() travelers: string = '1 Traveler, Economy';

  // OUTPUT EVENT TO PARENT
  @Output() search = new EventEmitter<any>();

  // Options for select inputs
  tripTypeOptions: SelectOption[] = [
    { value: 'One Way', label: 'One Way' },
    { value: 'Round Trip', label: 'Round Trip' }
  ];

  cityOptions: SelectOption[] = [
    { value: 'Jeddah', label: 'Jeddah' },
    { value: 'Riyadh', label: 'Riyadh' },
    { value: 'Dubai', label: 'Dubai' },
    { value: 'Cairo', label: 'Cairo' }
  ];

  travelersOptions: SelectOption[] = [
    { value: '1 Traveler, Economy', label: '1 Traveler, Economy' },
    { value: '2 Travelers, Economy', label: '2 Travelers, Economy' },
    { value: '1 Traveler, Business', label: '1 Traveler, Business' }
  ];

  private emitValues(): void {
    const data = {
      tripType: this.tripType,
      from: this.from,
      to: this.to,
      departureDate: this.departureDate,
      returnDate: this.returnDate,
      travelers: this.travelers
    };

    console.log('SEARCH BAR VALUES:', data);

    this.search.emit(data);
  }

  swap(): void {
    const temp = this.from;
    this.from = this.to;
    this.to = temp;

    this.emitValues();
  }

  onSearchClick(): void {
    this.emitValues();
  }

  onFieldChange(field: string, value: string | number | (string | number)[] | any): void {
    // normalize value to string when appropriate
    let normalized: any = value;
    if (Array.isArray(value)) {
      normalized = value.join(', ');
    } else if (typeof value === 'number') {
      normalized = String(value);
    } else if (value instanceof Date) {
      // Convert Date to ISO string for date picker
      normalized = value.toISOString().split('T')[0];
    }

    // update the property dynamically and log the change
    (this as any)[field] = normalized;
    console.log('SEARCH BAR FIELD CHANGED:', field, value);
    // emit the full payload so parent can react to live changes
    this.emitValues();
  }

  getFormattedDateFull(dateValue: string | Date | null): string {
    if (!dateValue) return '';
    let date: Date;
    if (dateValue instanceof Date) {
      date = dateValue;
    } else if (typeof dateValue === 'string') {
      date = new Date(dateValue);
    } else {
      return '';
    }
    if (isNaN(date.getTime())) return '';
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    const dayName = days[date.getDay()];
    return `${dayName}, ${day} ${month} ${year}`;
  }

  getDateSubtext(dateValue: string | Date | null): string {
    if (!dateValue) return '';
    let date: Date;
    if (dateValue instanceof Date) {
      date = dateValue;
    } else if (typeof dateValue === 'string') {
      date = new Date(dateValue);
    } else {
      return '';
    }
    if (isNaN(date.getTime())) return '';
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getDay()];
  }
}
