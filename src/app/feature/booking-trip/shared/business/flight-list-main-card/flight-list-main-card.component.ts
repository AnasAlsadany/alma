import { Component, EventEmitter, Input, Output, SimpleChanges, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FlightListOptionCardComponent } from '../flight-list-option-card/flight-list-option-card.component';
import { FlightOption as FlightModel } from '../../../pages/flight-bookings/pages/flight-list/filters-sidebar/mock-filter-data';
import { TranslateModule } from '@ngx-translate/core';
import { DialogComponent } from '../../ui/dialog/dialog.component';
import { ShareDialogComponent } from '../../../pages/flight-bookings/pages/flight-list/share-dialog/share-dialog.component';
import { ShareItinerarDialogComponent } from '../../../pages/flight-bookings/pages/flight-list/share-itinerar-dialog/share-itinerar-dialog.component';
import { RoutingUtil } from '../../../utils/routing.util';

interface FlightOptionView {
  id: string;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  duration: string;
  seatsLeft: number;
  labels: string[];
  isSelected?: boolean;
}

interface MainFlightData {
  airline: string;
  airlineCode: string;
  departureTime: string;
  arrivalTime: string;
  departureCode: string;
  arrivalCode: string;
  duration: string;
  stops: string;
  price: number;
  category: string;
  currency: string;
  seatsLeft: number;
}


@Component({
  selector: 'flight-main-card',
  standalone: true,
  imports: [CommonModule, FlightListOptionCardComponent, TranslateModule, DialogComponent, ShareDialogComponent, ShareItinerarDialogComponent],
  templateUrl: './flight-list-main-card.component.html',
  styleUrls: ['./flight-list-main-card.component.css']
})
export class FlightListMainCardComponent {
  private readonly router = inject(Router);
  private readonly routingUtil = inject(RoutingUtil);
  shareDialogOpen = false;
  shareItinerarOpen = false;
  @Input({ required: true }) flight!: FlightModel;
  @Input() featured = false;
  @Input() compact = false;

  // Outputs kept for future integration
  @Output() selectOption = new EventEmitter<string>();
  @Output() expandChange = new EventEmitter<boolean>();
  @Output() detailsClick = new EventEmitter<void>();

  expanded = false;

  get mainFlight(): MainFlightData {
    const seg = this.flight.segments[0];
    return {
      airline: this.flight.airline,
      airlineCode: this.flight.airlineCode,
      departureTime: seg?.departureTime ?? '',
      arrivalTime: seg?.arrivalTime ?? '',
      departureCode: seg?.departureCode ?? '',
      arrivalCode: seg?.arrivalCode ?? '',
      duration: seg?.duration ?? this.flight.duration,
      stops: seg?.stopsLabel ?? '—',
      price: this.flight.price,
      category: this.flight.category,
      currency: this.flight.currency,
      seatsLeft: seg?.seatsLeft ?? 0
    };
  }

  private _options: FlightOptionView[] = [];

  get options(): FlightOptionView[] {
    return this._options;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['flight'] && this.flight) {
      this._options = this.flight.segments.map((s, idx) => ({
        id: `${this.flight.id}-opt-${idx}`,
        departureTime: s.departureTime,
        arrivalTime: s.arrivalTime,
        flightNumber: this.flight.airlineCode,
        duration: s.duration,
        seatsLeft: s.seatsLeft ?? 0,
        labels: s.tags ?? [],
        isSelected: false
      }));
    }
  }

  onSelectOption(id: string) {
    // Toggle selection for the clicked option and clear others (single-select)
    this._options = this._options.map(opt => {
      if (opt.id === id) {
        return { ...opt, isSelected: !opt.isSelected };
      }
      return { ...opt, isSelected: false };
    });
    // Log selection to console for debugging
    const selected = this._options.find(o => o.id === id)?.isSelected;
    console.log('Option selected:', id, 'selectedState:', selected);

    this.selectOption.emit(id);
  }

  toggle() {
    this.expanded = !this.expanded;
    this.expandChange.emit(this.expanded);
  }

  openDetails() {
    console.log('ahmed2');

    this.detailsClick.emit();
  }

  openShareDialog() {
    this.shareDialogOpen = true;
  }

  openShareItinerarDialog() {
    this.shareItinerarOpen = true;
  }

  handleOpenShareItinerar(): void {
    // Close the small share preview and open the full share-itinerar dialog
    this.shareDialogOpen = false;
    this.shareItinerarOpen = true;
  }

  goToTripDetails(id: string) {
    if (!id) return;
    // Navigate to the booking-trip flights trip-details route with dynamic account prefix and pass id as a route param
    this.routingUtil.navigate(`flights/trip-details/${id}`)
      .catch((err: any) => {
        console.error('Navigation to trip-details failed', err);
      });
  }
}
