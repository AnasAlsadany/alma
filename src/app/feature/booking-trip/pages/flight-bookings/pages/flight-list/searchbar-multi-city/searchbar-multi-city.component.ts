import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-searchbar-multi-city',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, SelectInputComponent],
  templateUrl: './searchbar-multi-city.component.html',
  styleUrl: './searchbar-multi-city.component.css'
})
export class SearchbarMultiCityComponent {
  @Input() tripType: string = 'Multi City';
  @Input() routeDisplay: string = 'Jeddah, Saudi Arabia to Jeddah, Saudi Arbia Via Du...';
  @Input() travelers: string = '1 Traveler, Economy';

  @Output() search = new EventEmitter<any>();

  tripTypeOptions: SelectOption[] = [
    { value: 'One Way', label: 'One Way' },
    { value: 'Round Trip', label: 'Round Trip' },
    { value: 'Multi City', label: 'Multi City' }
  ];

  routeOptions: SelectOption[] = [
    { value: 'Jeddah, Saudi Arabia to Jeddah, Saudi Arbia Via Du...', label: 'Jeddah, Saudi Arabia to Jeddah, Saudi Arbia Via Du...' },
    { value: 'Riyadh to Dubai Via Cairo', label: 'Riyadh to Dubai Via Cairo' },
    { value: 'Dammam to Jeddah Via Medina', label: 'Dammam to Jeddah Via Medina' }
  ];

  travelersOptions: SelectOption[] = [
    { value: '1 Traveler, Economy', label: '1 Traveler, Economy' },
    { value: '2 Travelers, Economy', label: '2 Travelers, Economy' },
    { value: '1 Traveler, Business', label: '1 Traveler, Business' }
  ];

  private emitValues(): void {
    const data = {
      tripType: this.tripType,
      routeDisplay: this.routeDisplay,
      travelers: this.travelers
    };

    console.log('MULTI CITY SEARCH BAR VALUES:', data);
    this.search.emit(data);
  }

  onFieldChange(field: string, value: any): void {
    let normalized: any = value;
    if (Array.isArray(value)) {
      normalized = value.join(', ');
    } else if (typeof value === 'number') {
      normalized = String(value);
    }

    (this as any)[field] = normalized;
    console.log('FIELD CHANGED:', field, value);
    this.emitValues();
  }

  onSearchClick(): void {
    this.emitValues();
  }
}
