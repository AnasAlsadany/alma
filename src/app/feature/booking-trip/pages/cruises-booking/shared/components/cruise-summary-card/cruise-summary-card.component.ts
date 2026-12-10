import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cruise-summary-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-summary-card.component.html',
  styleUrl: './cruise-summary-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CruiseSummaryCardComponent {
  @Input() cruiseName: string = '7 Nights Eastern Caribbean';
  @Input() cruiseLine: string = '';
  @Input() shipName: string = 'Icon of the Seas';
  @Input() location: string = 'Miami, Florida';
  @Input() image: string = 'assets/FakeImage/ships.svg';
  @Input() dateRange: string = '';
  @Input() guests: number = 0;
  @Input() guestsLabel: string = '';

  @Input() deck: string = '';
  /** Stateroom position on deck (e.g. Mid, Aft). */
  @Input() stateroomLocation: string = '';
  @Input() roomType: string = '';
  @Input() roomNumber: string = '';
  @Input() bedType: string = 'King Size Bed';
  @Input() mealPlan: string = 'Included';
  @Input() departure: string = 'Sun, 22 Jun 2025';
  @Input() arrival: string = 'Sun, 29 Jun 2025';
  
  @Input() isRefundable: boolean = false;
  @Input() inPolicy: boolean = true;
}
