import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface Traveler {
  name: string;
  employee_id?: string;
  cost_center?: string;
  profileIcon?: string;
  role?: string;
  isPrimary?: boolean;
}

@Component({
  selector: 'app-traveler-details-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './traveler-details-card.component.html',
  styleUrl: './traveler-details-card.component.css'
})
export class TravelerDetailsCardComponent {
  @Input() primaryTraveler?: Traveler;
  @Input() otherTravelers?: Traveler[] = [];
  @Input() titleKey: string = 'TRAVELER_DETAILS';
  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
}
