import { Component, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';

@Component({
  selector: 'app-filters-sidebar-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent,
    InputTextComponent
  ],
  templateUrl: './filters-sidebar-list.component.html',
  styleUrl: './filters-sidebar-list.component.css'
})
export class FiltersSidebarListComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private translate = inject(TranslateService);

  // Signals for accordion states
  expanded = signal<Record<string, boolean>>({
    source: true,
    hotelType: false,
    price: true,
    starRating: true,
    amenities: false,
    guestType: false,
    foodDining: false,
    distanceCenter: false
  });

  // Filter values
  searchQuery = signal('');
  price = signal(2430);
  selectedSortBy = signal('');

  // Sort options with translation keys
  private sortOptionsKeys: SelectOption[] = [
    { value: 'recommended', label: 'HOTEL_LIST.RECOMMENDED' },
    { value: 'priceLow', label: 'HOTEL_LIST.PRICE_LOW_TO_HIGH' },
    { value: 'priceHigh', label: 'HOTEL_LIST.PRICE_HIGH_TO_LOW' },
    { value: 'rating', label: 'HOTEL_LIST.RATING' }
  ];

  // Signal to trigger recomputation on language change
  private languageChange = signal(this.translate.currentLang || 'en');

  // Computed sort options with translated labels
  sortOptions = computed<SelectOption[]>(() => {
    // Access languageChange to make it reactive
    const _ = this.languageChange();
    return this.sortOptionsKeys.map(option => ({
      ...option,
      label: this.translate.instant(option.label)
    }));
  });

  constructor() {
    // Listen to language changes
    this.translate.onLangChange.subscribe(() => {
      this.languageChange.set(this.translate.currentLang);
    });
  }

  sources = [
    { id: 'amadeus', name: 'Amadeus', checked: false },
    { id: 'sabre', name: 'Sabre', checked: false },
    { id: 'hotelbeds', name: 'Hotelbeds', checked: false },
    { id: 'travelport', name: 'Travelport', checked: false },
    { id: 'tbo', name: 'TBO Holidays', checked: false }
  ];

  starRatings = [
    { id: '5stars', name: 'HOTEL_LIST.5STARS', checked: false },
    { id: '4stars', name: 'HOTEL_LIST.4STARS', checked: false },
    { id: '3stars', name: 'HOTEL_LIST.3STARS', checked: false },
    { id: '2stars', name: 'HOTEL_LIST.2STARS', checked: false },
    { id: '1star', name: 'HOTEL_LIST.1STAR', checked: false }
  ];

  toggle(section: string) {
    this.expanded.update(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }

  resetFilters() {
    this.searchQuery.set('');
    this.price.set(2430);
    this.selectedSortBy.set('');
    // Clear checkboxes if needed (logic to be refined based on model binding)
  }

  onPriceChange(value: string) {
    this.price.set(Number(value));
  }

  exploreMap() {
    // Get current URL and replace 'list' with 'explore-map', preserving query params
    const currentUrl = this.router.url;
    const urlParts = currentUrl.split('?');
    const path = urlParts[0].replace(/\/list$/, '/explore-map');
    const query = urlParts[1] ? `?${urlParts[1]}` : '';
    this.router.navigateByUrl(path + query);
  }
}
