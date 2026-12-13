import { Component, EventEmitter, Input, Output } from '@angular/core';
import { PageHeadComponent } from "../page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';

export interface BookingDetail {
  key: string;
  value: string;
}

@Component({
  selector: 'app-booking-page-head',
  imports: [PageHeadComponent, TranslateModule, CommonModule],
  templateUrl: './booking-page-head.component.html',
  styleUrl: './booking-page-head.component.css'
})
export class BookingPageHeadComponent {

  @Input() bookingDetails: BookingDetail[] = [];
  @Input() tripName: string = '';
  @Input() nameLabelKey: string = 'TRIP_NAME';
  @Input() status: string = '';
  @Input() statusBadgeClass = '';
  @Input() translateStatus = true;
  @Input() action: string = '';
  @Input() title: string = 'Booking Details';
  @Input() deleteTrip: boolean = false;
  @Input() showEditIcon: boolean = false;
  @Input() emptyAsDash = false;
  @Output() actionClick: EventEmitter<void> = new EventEmitter<void>();
  @Output() deleteTripClick: EventEmitter<void> = new EventEmitter<void>();


  getStatusClass(status: string): string {
    if (!status) return '';
    return status.toLowerCase().replace(/\s+/g, '-');
  }

  displayValue(value: string | null | undefined): string {
    if (!this.emptyAsDash) {
      return value ?? '';
    }
    if (value == null || String(value).trim() === '') {
      return '-';
    }
    return String(value);
  }

}
