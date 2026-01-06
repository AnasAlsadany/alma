import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { CheckboxInputComponent } from 'src/app/shared/components/inputs/checkbox-input/checkbox-input.component';

@Component({
  selector: 'app-sidebar-filters-cab',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslateModule,
    SelectInputComponent,
    CheckboxInputComponent
  ],
  templateUrl: './sidebar-filters-cab.component.html',
  styleUrl: './sidebar-filters-cab.component.css'
})
export class SidebarFiltersCabComponent {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private translate = inject(TranslateService);

  // Signals for accordion states
  expanded = signal<Record<string, boolean>>({
    source: true,
    cabType: true,
    fuelType: false,
    carModel: true,
    policy: false
  });

  // Filter values
  selectedSortBy = signal('');

  // Mock data getters with translation
  get sortOptions(): SelectOption[] {
    return [
      { value: 'recommended', label: this.translate.instant('CAB_BOOKING.RECOMMENDED') },
      { value: 'priceLow', label: this.translate.instant('CAB_BOOKING.PRICE_LOW_HIGH') },
      { value: 'priceHigh', label: this.translate.instant('CAB_BOOKING.PRICE_HIGH_LOW') },
      { value: 'rating', label: this.translate.instant('CAB_BOOKING.RATING') }
    ];
  }

  sources = [
    { id: 'amadeus', name: 'Amadeus', checked: false },
    { id: 'sabre', name: 'Sabre', checked: false },
    { id: 'travelport', name: 'Travelport', checked: false },
    { id: 'cartrawler', name: 'CarTrawler', checked: false },
    { id: 'splyt', name: 'Splyt', checked: false }
  ];

  cabTypesData = [
    { id: 'mini', nameKey: 'CAB_BOOKING.MINI_CAR', checked: false },
    { id: 'sedan', nameKey: 'CAB_BOOKING.SEDAN', checked: false },
    { id: 'suv', nameKey: 'CAB_BOOKING.SUV', checked: false },
    { id: 'premium', nameKey: 'CAB_BOOKING.PREMIUM', checked: false }
  ];

  get cabTypes() {
    return this.cabTypesData.map(c => ({
      ...c,
      name: this.translate.instant(c.nameKey)
    }));
  }

  fuelTypesData = [
    { id: 'petrol', nameKey: 'CAB_BOOKING.PETROL', checked: false },
    { id: 'diesel', nameKey: 'CAB_BOOKING.DIESEL', checked: false },
    { id: 'electric', nameKey: 'CAB_BOOKING.ELECTRIC', checked: false },
    { id: 'hybrid', nameKey: 'CAB_BOOKING.HYBRID', checked: false }
  ];

  get fuelTypes() {
    return this.fuelTypesData.map(f => ({
      ...f,
      name: this.translate.instant(f.nameKey)
    }));
  }

  carModels = [
    { id: 'honda-amaze', name: 'Honda Amaze', checked: false },
    { id: 'kia-carens', name: 'Kia Carens', checked: false },
    { id: 'toyota-innova', name: 'Toyota Innova', checked: false },
    { id: 'honda-city', name: 'Honda City', checked: false },
    { id: 'mercedes-benz', name: 'Mercedes-Benz', checked: false }
  ];

  policiesData = [
    { id: 'free-cancellation', nameKey: 'CAB_BOOKING.FREE_CANCELLATION', checked: false },
    { id: 'pay-at-pickup', nameKey: 'CAB_BOOKING.PAY_AT_PICKUP', checked: false },
    { id: 'unlimited-mileage', nameKey: 'CAB_BOOKING.UNLIMITED_MILEAGE', checked: false }
  ];

  get policies() {
    return this.policiesData.map(p => ({
      ...p,
      name: this.translate.instant(p.nameKey)
    }));
  }

  showMoreCarModels = signal(false);

  toggle(section: string) {
    this.expanded.update(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  }

  resetFilters() {
    this.selectedSortBy.set('');
    this.sources.forEach(s => s.checked = false);
    this.cabTypes.forEach(c => c.checked = false);
    this.fuelTypes.forEach(f => f.checked = false);
    this.carModels.forEach(c => c.checked = false);
    this.policies.forEach(p => p.checked = false);
  }

  selectAllCabTypes() {
    this.cabTypes.forEach(c => c.checked = true);
  }

  selectNoneCabTypes() {
    this.cabTypes.forEach(c => c.checked = false);
  }

  selectAllCarModels() {
    this.carModels.forEach(c => c.checked = true);
  }

  selectNoneCarModels() {
    this.carModels.forEach(c => c.checked = false);
  }

  toggleViewMoreCarModels() {
    this.showMoreCarModels.update(prev => !prev);
  }
}
