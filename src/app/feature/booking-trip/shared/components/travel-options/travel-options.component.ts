import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-travel-options',
  standalone: true,
  imports: [NgFor, TranslateModule],
  templateUrl: './travel-options.component.html',
  styleUrl: './travel-options.component.css',
})
export class TravelOptionsComponent {
  tabs = [
    { id: 'star', label: 'TRAVEL_OPTIONS.TABS.STAR' },
    { id: 'cities', label: 'TRAVEL_OPTIONS.TABS.CITIES' },
    { id: 'intl', label: 'TRAVEL_OPTIONS.TABS.INTL' },
    { id: 'domestic', label: 'TRAVEL_OPTIONS.TABS.DOMESTIC' },
  ];

  activeTab = this.tabs[0].id;

  options: Record<string, string[]> = {
    star: [


      'Luxury resorts','5-star hotels',
      '4-star hotels',
      '3-star hotels',
      'Boutique hotels',
      'Luxury resorts',
      '4-star hotels',
      '3-star hotels',
      'Boutique hotels',
      'Luxury resorts','5-star hotels',
      '4-star hotels',
      '3-star hotels',
      'Boutique hotels',
      'Luxury resorts',
      '4-star hotels',
      '3-star hotels',
      'Boutique hotels',
      'Luxury resorts',
    ],
    cities: [

      'Cairo',
      'Abu Dhabi', 'Dubai',
      'Riyadh',
      'Jeddah',
      'Cairo',
      'Abu Dhabi', 'Dubai',
      'Riyadh',
      'Jeddah',
      'Cairo',
      'Abu Dhabi', 'Dubai',
      'Riyadh',
      'Jeddah',
      'Cairo',
      'Abu Dhabi',
    ],
    intl: [
      'Istanbul, Türkiye',
      'London, UK',
      'Paris, France',
      'Bangkok, Thailand',
      'New York, USA','Istanbul, Türkiye',
      'London, UK',
      'Paris, France',
      'Bangkok, Thailand',
      'New York, USA','Istanbul, Türkiye',
      'London, UK',
      'Paris, France',
      'Bangkok, Thailand',
      'New York, USA','Istanbul, Türkiye',
      'London, UK',
      'Paris, France',
      'Bangkok, Thailand',
      'New York, USA',
    ],
    domestic: [
      'AlUla',
      'Abha',
      'Al Khobar',
      'Dammam',
      'Taif',
    ],
  };

  setActive(tabId: string) {
    this.activeTab = tabId;
  }

  getActiveOptions(): string[] {
    return this.options[this.activeTab] || [];
  }
}
