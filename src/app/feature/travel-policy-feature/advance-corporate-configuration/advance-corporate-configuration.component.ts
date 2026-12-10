import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";
import { RestrictCountriesComponent } from '../popups/restrict-countries/restrict-countries.component';
import { RestrictAirlinesComponent } from '../popups/restrict-airlines/restrict-airlines.component';
import { RestrictSectorsComponent } from '../popups/restrict-sectors/restrict-sectors.component';

interface RestrictedItem {
  id: string;
  name: string;
  reason?: string;
  restrictionType?: 'only_within' | 'block_all';
  onlyWithinSector?: boolean;
  from?: string;
  to?: string;
}

@Component({
  selector: 'app-advance-corporate-configuration',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    CustomBtnComponent,
    PageHeadComponent,
    RestrictCountriesComponent,
    RestrictAirlinesComponent,
    RestrictSectorsComponent
  ],
  templateUrl: './advance-corporate-configuration.component.html',
  styleUrl: './advance-corporate-configuration.component.css'
})
export class AdvanceCorporateConfigurationComponent implements OnInit {
  configurationForm: FormGroup;
  
  // Popup states
  isRestrictCountriesOpen: boolean = false;
  isRestrictAirlinesOpen: boolean = false;
  isRestrictSectorsOpen: boolean = false;
  
  // Restricted items data
  restrictedCountries: RestrictedItem[] = [];
  restrictedAirlines: RestrictedItem[] = [];
  restrictedSectors: RestrictedItem[] = [];
  
  // Current editing item (for Edit functionality)
  editingCountry: RestrictedItem | null = null;
  editingAirline: RestrictedItem | null = null;
  editingSector: RestrictedItem | null = null;
  
  timeWindowOptions: SelectOption[] = [
    { value: '1hr', label: '1hr' },
    { value: '2hr', label: '2hr' },
    { value: '3hr', label: '3hr' },
    { value: '4hr', label: '4hr' },
    { value: '5hr', label: '5hr' },
    { value: '6hr', label: '6hr' },
    { value: '7hr', label: '7hr' },
    { value: '8hr', label: '8hr' },
    { value: '12hr', label: '12hr' },
    { value: '24hr', label: '24hr' }
  ];

  constructor(private fb: FormBuilder) {
    this.configurationForm = this.fb.group({
      shorthaul: ['', Validators.required],
      longhaul: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    // Load saved configuration if exists
  }

  onSaveDetails(): void {
    if (this.configurationForm.valid) {
      const formData = this.configurationForm.value;
      console.log('Saving configuration:', formData);
      // TODO: Implement save logic
    } else {
      this.configurationForm.markAllAsTouched();
    }
  }

  onAddCountry(): void {
    // If countries already exist, edit instead of add
    if (this.restrictedCountries.length > 0) {
      this.onEditCountry();
      return;
    }
    this.editingCountry = null;
    this.isRestrictCountriesOpen = true;
  }

  onAddAirlines(): void {
    // If airlines already exist, edit instead of add
    if (this.restrictedAirlines.length > 0) {
      this.onEditAirline();
      return;
    }
    this.editingAirline = null;
    this.isRestrictAirlinesOpen = true;
  }

  onAddSectors(): void {
    // If sectors already exist, edit instead of add
    if (this.restrictedSectors.length > 0) {
      this.onEditSector();
      return;
    }
    this.editingSector = null;
    this.isRestrictSectorsOpen = true;
  }

  onEditCountry(): void {
    if (this.restrictedCountries.length > 0) {
      // For editing, pass all country names as comma-separated string
      this.editingCountry = {
        id: 'edit-all-countries',
        name: this.restrictedCountries.map(c => c.name).join(', '),
        reason: this.getCountriesReason(),
        restrictionType: this.restrictedCountries[0]?.restrictionType || 'block_all'
      };
      this.isRestrictCountriesOpen = true;
    }
  }

  onEditAirline(): void {
    if (this.restrictedAirlines.length > 0) {
      // For editing, pass all airline names as comma-separated string
      // The popup will parse and load them
      this.editingAirline = {
        id: 'edit-all-airlines',
        name: this.restrictedAirlines.map(a => a.name).join(', '),
        reason: this.getAirlinesReason()
      };
      this.isRestrictAirlinesOpen = true;
    }
  }

  onEditSector(): void {
    if (this.restrictedSectors.length > 0) {
      // Edit the first sector
      this.editingSector = this.restrictedSectors[0];
      this.isRestrictSectorsOpen = true;
    }
  }

  onCloseRestrictCountries(): void {
    this.isRestrictCountriesOpen = false;
    this.editingCountry = null;
  }

  onCloseRestrictAirlines(): void {
    this.isRestrictAirlinesOpen = false;
    this.editingAirline = null;
  }

  onCloseRestrictSectors(): void {
    this.isRestrictSectorsOpen = false;
    this.editingSector = null;
  }

  onSaveRestrictCountries(data: any): void {
    const countries = Array.isArray(data.countries) ? data.countries : [data.countries];
    const reason = data.reason || '';
    
    if (this.editingCountry) {
      // Editing mode: replace all countries with the new selection
      this.restrictedCountries = countries.map((countryValue: string | number, index: number) => {
        const countryOption = this.getCountryOption(countryValue);
        const countryName = countryOption ? countryOption.label : String(countryValue);
        return {
          id: `country-${Date.now()}-${index}`,
          name: countryName,
          reason: reason,
          restrictionType: data.restrictionType || 'block_all'
        };
      });
    } else {
      // Adding mode: only add if no countries exist
      if (this.restrictedCountries.length === 0) {
        countries.forEach((countryValue: string | number, index: number) => {
          const countryOption = this.getCountryOption(countryValue);
          const countryName = countryOption ? countryOption.label : String(countryValue);
          this.restrictedCountries.push({
            id: `country-${Date.now()}-${index}`,
            name: countryName,
            reason: reason,
            restrictionType: data.restrictionType || 'block_all'
          });
        });
      }
    }
  }

  onSaveRestrictAirlines(data: any): void {
    const airlines = Array.isArray(data.airlines) ? data.airlines : [data.airlines];
    const reason = data.reason || '';
    
    if (this.editingAirline) {
      // Editing mode: replace all airlines with the new selection
      this.restrictedAirlines = airlines.map((airlineValue: string | number, index: number) => {
        const airlineOption = this.getAirlineOption(airlineValue);
        const airlineName = airlineOption ? airlineOption.label : String(airlineValue);
        return {
          id: `airline-${Date.now()}-${index}`,
          name: airlineName,
          reason: reason
        };
      });
    } else {
      // Adding mode: only add if no airlines exist
      if (this.restrictedAirlines.length === 0) {
        airlines.forEach((airlineValue: string | number, index: number) => {
          const airlineOption = this.getAirlineOption(airlineValue);
          const airlineName = airlineOption ? airlineOption.label : String(airlineValue);
          this.restrictedAirlines.push({
            id: `airline-${Date.now()}-${index}`,
            name: airlineName,
            reason: reason
          });
        });
      }
    }
  }

  onSaveRestrictSectors(data: any): void {
    const sectorName = `${data.from} - ${data.to}`;
    const reason = data.reason || '';
    
    if (this.editingSector) {
      // Editing mode: update the existing sector
      const index = this.restrictedSectors.findIndex(s => s.id === this.editingSector!.id);
      if (index !== -1) {
        this.restrictedSectors[index] = {
          id: this.editingSector.id,
          name: sectorName,
          reason: reason,
          onlyWithinSector: data.onlyWithinSector || false,
          from: data.from,
          to: data.to
        };
      }
    } else {
      // Adding mode: only add if no sectors exist
      if (this.restrictedSectors.length === 0) {
        this.restrictedSectors.push({
          id: `sector-${Date.now()}`,
          name: sectorName,
          reason: reason,
          onlyWithinSector: data.onlyWithinSector || false,
          from: data.from,
          to: data.to
        });
      }
    }
  }

  onRemoveCountry(id: string): void {
    // When removing, if it's the last item, clear everything
    // Otherwise, just remove that item
    if (this.restrictedCountries.length === 1) {
      this.restrictedCountries = [];
    } else {
      this.restrictedCountries = this.restrictedCountries.filter(c => c.id !== id);
    }
  }

  onRemoveAirline(id: string): void {
    // When removing, if it's the last item, clear everything
    // Otherwise, just remove that item
    if (this.restrictedAirlines.length === 1) {
      this.restrictedAirlines = [];
    } else {
      this.restrictedAirlines = this.restrictedAirlines.filter(a => a.id !== id);
    }
  }

  onRemoveSector(id: string): void {
    // When removing, if it's the last item, clear everything
    // Otherwise, just remove that item
    if (this.restrictedSectors.length === 1) {
      this.restrictedSectors = [];
    } else {
      this.restrictedSectors = this.restrictedSectors.filter(s => s.id !== id);
    }
  }

  getCountryOption(value: string | number): SelectOption | undefined {
    const countryOptions: SelectOption[] = [
      { value: 'US', label: 'United States' },
      { value: 'UK', label: 'United Kingdom' },
      { value: 'CA', label: 'Canada' },
      { value: 'AU', label: 'Australia' },
      { value: 'DE', label: 'Germany' },
      { value: 'FR', label: 'France' },
      { value: 'IT', label: 'Italy' },
      { value: 'ES', label: 'Spain' },
      { value: 'NL', label: 'Netherlands' },
      { value: 'BE', label: 'Belgium' },
      { value: 'CH', label: 'Switzerland' },
      { value: 'AT', label: 'Austria' },
      { value: 'SE', label: 'Sweden' },
      { value: 'NO', label: 'Norway' },
      { value: 'DK', label: 'Denmark' },
      { value: 'FI', label: 'Finland' },
      { value: 'PL', label: 'Poland' },
      { value: 'CZ', label: 'Czech Republic' },
      { value: 'GR', label: 'Greece' },
      { value: 'PT', label: 'Portugal' },
      { value: 'IE', label: 'Ireland' },
      { value: 'JP', label: 'Japan' },
      { value: 'CN', label: 'China' },
      { value: 'IN', label: 'India' },
      { value: 'BR', label: 'Brazil' },
      { value: 'MX', label: 'Mexico' },
      { value: 'AR', label: 'Argentina' },
      { value: 'ZA', label: 'South Africa' },
      { value: 'AE', label: 'United Arab Emirates' },
      { value: 'SA', label: 'Saudi Arabia' },
      { value: 'AF', label: 'Africa' },
      { value: 'USA', label: 'USA' }
    ];
    return countryOptions.find(opt => opt.value === value || opt.label === value);
  }

  getAirlineOption(value: string | number): SelectOption | undefined {
    const airlineOptions: SelectOption[] = [
      { value: 'air-india', label: 'Air India' },
      { value: 'air-china', label: 'Air China' },
      { value: 'emirates', label: 'Emirates' },
      { value: 'qatar', label: 'Qatar Airways' },
      { value: 'etihad', label: 'Etihad Airways' },
      { value: 'lufthansa', label: 'Lufthansa' },
      { value: 'british-airways', label: 'British Airways' },
      { value: 'air-france', label: 'Air France' },
      { value: 'klm', label: 'KLM' },
      { value: 'turkish', label: 'Turkish Airlines' },
      { value: 'singapore', label: 'Singapore Airlines' },
      { value: 'cathay', label: 'Cathay Pacific' },
      { value: 'japan', label: 'Japan Airlines' },
      { value: 'ana', label: 'ANA' },
      { value: 'korean', label: 'Korean Air' },
      { value: 'thai', label: 'Thai Airways' },
      { value: 'malaysia', label: 'Malaysia Airlines' },
      { value: 'qantas', label: 'Qantas' },
      { value: 'virgin', label: 'Virgin Atlantic' },
      { value: 'delta', label: 'Delta Air Lines' },
      { value: 'united', label: 'United Airlines' },
      { value: 'american', label: 'American Airlines' },
      { value: 'southwest', label: 'Southwest Airlines' },
      { value: 'jetblue', label: 'JetBlue' },
      { value: 'alaska', label: 'Alaska Airlines' }
    ];
    return airlineOptions.find(opt => opt.value === value || opt.label === value);
  }

  getCountriesReason(): string {
    if (this.restrictedCountries.length === 0) return '';
    // Get reason from first country or combine all reasons
    const reasons: string[] = this.restrictedCountries
      .map(c => c.reason)
      .filter((r): r is string => typeof r === 'string' && r.trim() !== '');
    return reasons.length > 0 ? reasons[0] : '';
  }

  getAirlinesReason(): string {
    if (this.restrictedAirlines.length === 0) return '';
    // Get reason from first airline or combine all reasons
    const reasons: string[] = this.restrictedAirlines
      .map(a => a.reason)
      .filter((r): r is string => typeof r === 'string' && r.trim() !== '');
    return reasons.length > 0 ? reasons[0] : '';
  }

  getSectorsReason(): string {
    if (this.restrictedSectors.length === 0) return '';
    // Get reason from first sector or combine all reasons
    const reasons: string[] = this.restrictedSectors
      .map(s => s.reason)
      .filter((r): r is string => typeof r === 'string' && r.trim() !== '');
    return reasons.length > 0 ? reasons[0] : '';
  }
}
