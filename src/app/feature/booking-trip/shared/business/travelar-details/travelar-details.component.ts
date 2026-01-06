import { Component, signal, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TravelerDetailsFormComponent } from '../traveler-details-form/traveler-details-form.component';
import { CommonModule } from '@angular/common';

interface Traveler {
  id: string;
  number: number;
}

@Component({
  selector: 'app-travelar-details',
  standalone: true,
  imports: [FormsModule, TranslateModule, TravelerDetailsFormComponent, CommonModule],
  templateUrl: './travelar-details.component.html',
  styleUrl: './travelar-details.component.css'
})
export class TravelarDetailsComponent {
  private translate = inject(TranslateService);

  // Track travelers as signals (start with 1 traveler by default)
  travelers = signal<Traveler[]>([
    { id: 'traveler-1', number: 1 }
  ]);

  // Track expanded travelers (Set of traveler IDs that are expanded)
  expandedTravelers = signal<Set<string>>(new Set<string>());

  // Check if a traveler's form should be expanded
  isTravelerExpanded(travelerId: string): boolean {
    return this.expandedTravelers().has(travelerId);
  }

  // Toggle traveler expansion (independent - multiple can be open)
  toggleTraveler(travelerId: string): void {
    const current = this.expandedTravelers();
    const newSet = new Set(current);

    if (newSet.has(travelerId)) {
      newSet.delete(travelerId);
    } else {
      newSet.add(travelerId);
    }

    this.expandedTravelers.set(newSet);
  }

  // Add a new traveler
  addTraveler(): void {
    const newNumber = this.travelers().length + 1;
    const newTraveler: Traveler = {
      id: `traveler-${newNumber}`,
      number: newNumber
    };
    this.travelers.update(current => [...current, newTraveler]);
    // Expand the newly added traveler's form
    const current = this.expandedTravelers();
    const newSet = new Set(current);
    newSet.add(newTraveler.id);
    this.expandedTravelers.set(newSet);
  }

  // Get traveler by ID
  getTravelerById(id: string): Traveler | undefined {
    return this.travelers().find(t => t.id === id);
  }

  // Get traveler label text
  getTravelerLabel(travelerNumber: number): string {
    return this.translate.instant('TRAVELER_DETAILSS.TRAVELER_N', { number: travelerNumber });
  }
}
