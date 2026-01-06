import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { FlightListOptionCardComponent } from 'booking-trip-shared/business/flight-list-option-card/flight-list-option-card.component';
import { RoutingUtil } from '../../../../../utils/routing.util';

@Component({
  selector: 'app-round-trip-card-list',
  standalone: true,
  imports: [TranslateModule, FlightListOptionCardComponent],
  templateUrl: './round-trip-card-list.component.html',
  styleUrl: './round-trip-card-list.component.css'
})
export class RoundTripCardListComponent {
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  @Input() cardData: any = {
    departure: {
      date: 'Sunday, 22 June 2025',
      airline: 'Saudia',
      airlineCode: 'Corporate',
      departureTime: '11:40',
      arrivalTime: '15:25',
      route: 'Jeddah (JED) - Abu Dhabi (AUH)',
      duration: '2 h 45 m',
      stops: 'Non Stop'
    },
    return: {
      date: 'Sunday, 29 June 2025',
      airline: 'Saudia',
      badges: ['Flexi', 'Amadeus'],
      departureTime: '11:40',
      arrivalTime: '15:25',
      route: 'Abu Dhabi (AUH) - Jeddah (JED)',
      duration: '2 h 45 m',
      stops: 'Non Stop'
    },
    price: 'SAR 291',
    upgradeAvailable: true,
    seatsLeft: 8,
    refundable: false,
    corporateMessage: null,
    options: []
  };

  @Output() viewDetailsClick = new EventEmitter<void>();
  @Output() shareClick = new EventEmitter<void>();
  @Output() selectClick = new EventEmitter<void>();

  expanded = false;

  get options() {
    return this.cardData?.options || [];
  }

  get mainDepartureCode(): string {
    return this.cardData?.departure?.route?.split('(')[1]?.split(')')[0] || 'JED';
  }

  get mainArrivalCode(): string {
    const route = this.cardData?.departure?.route || '';
    const match = route.match(/\(([^)]+)\)/g);
    return match && match.length > 1 ? match[1].replace(/[()]/g, '') : 'DXB';
  }

  onSelectOption(id: string): void {
    console.log('Option selected:', id);
    // TODO: Handle option selection
  }

  toggle(): void {
    this.expanded = !this.expanded;
  }

  onViewDetails(): void {
    this.viewDetailsClick.emit();
  }

  onShare(): void {
    this.shareClick.emit();
  }

  onSelect(): void {
    this.selectClick.emit();
    this.goToTripDetails(this.cardData.id);
  }

  goToTripDetails(id: string): void {
    if (!id) return;
    // Navigate to the booking-trip flights trip-details route with dynamic account prefix and pass id as a route param
    this.routingUtil.navigate(`flights/trip-details/${id}`)
      .catch((err: any) => {
        console.error('Navigation to trip-details failed', err);
      });
  }
}
