import { Component, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { title } from 'process';

@Component({
  selector: 'app-booking-success-modal',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './booking-success-modal.component.html',
  styleUrl: './booking-success-modal.component.css'
})
export class BookingSuccessModalComponent {

  open = input(false);
  title = input('FLIGHT_BOOKING.BOOKING_COMPLETED');
  icon = input('./assets/icons/rihgt.svg');
  subtitle = input('FLIGHT_BOOKING.BOOKING_SUCCESSFULLY_COMPLETED');
  description = input('FLIGHT_BOOKING.BOOKING_CONFIRMED_DESC');
  close = output<void>();


  onClose(): void {
    this.close.emit();
  }

}
