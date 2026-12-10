import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  HostBinding,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { CruiseItineraryDetails } from '../../../../services/models/cruise-itinerary.models';
import { Cruise } from '../../../../shared/models/cruise.model';

@Component({
  selector: 'app-cruise-summary-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-summary-card.component.html',
  styleUrl: './cruise-summary-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CruiseSummaryCardComponent {
  readonly defaultImage = 'assets/FakeImage/image-4.png';

  @Input() itinerary?: CruiseItineraryDetails | null;
  @Input() cruise?: Cruise | null;
  @Input() selected = false;
  @Input() selectable = false;
  @Input() compact = false;

  @Output() itinerarySelect = new EventEmitter<number>();

  @HostBinding('class.cruise-summary-card--selectable')
  get isSelectable(): boolean {
    return this.selectable;
  }

  @HostBinding('class.cruise-summary-card--selected')
  get isSelected(): boolean {
    return this.selected;
  }

  @HostBinding('class.cruise-summary-card--compact')
  get isCompact(): boolean {
    return this.compact;
  }

  @HostListener('click')
  onHostClick(): void {
    if (!this.selectable) return;
    const id = this.display?.id;
    if (id) this.itinerarySelect.emit(id);
  }

  get display(): CruiseItineraryDetails | null {
    if (this.itinerary) return this.itinerary;
    if (!this.cruise) return null;
    return {
      id: this.cruise.id,
      name: this.cruise.name,
      shipName: this.cruise.ship,
      tripType: this.cruise.tripType,
      nights: this.cruise.nights,
      price: this.cruise.price,
      currency: this.cruise.currency,
      rating: this.cruise.starRating,
      reviewCount: this.cruise.userRating,
      image: this.cruise.image,
      images: this.cruise.images ?? [],
      visitingPorts: this.cruise.visitingPorts,
      departureLocation: this.cruise.roundTripLocation,
      schedule: [],
      shipHighlights: [],
      highlightCards: [],
      shipFacts: [],
      staterooms: [],
      galleryImages: [],
    };
  }
}
