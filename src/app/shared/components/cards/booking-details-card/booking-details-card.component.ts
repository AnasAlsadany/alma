import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-booking-details-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './booking-details-card.component.html',
  styleUrl: './booking-details-card.component.css'
})
export class BookingDetailsCardComponent {
  @Input() requestedBy?: string;
  @Input() requestedOn?: string;
  @Input() approvedOn?: string;
  @Input() cancelledOn?: string;
  @Input() cancellationReason?: string;
  @Input() refundAmount?: number;
  @Input() paymentMethod?: string;
  @Input() approvalBy?: string;
  @Input() currency?: string;
  @Input() titleKey: string = 'BOOKING_DETAILS';
  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
  @Input() formatCurrency?: (amount: number, currency: string) => string;
}
