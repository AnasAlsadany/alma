import { NgClass } from '@angular/common';
import { Component, input, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { DealCardComponent } from '../deal-card/deal-card.component';


export interface Deal {
  airline: string;
  logo: string;
  class: string;
  date: string;
  from: string;
  to: string;
  price: string;
}
@Component({
  selector: 'app-best-deal-section',
  imports: [NgClass, DealCardComponent, TranslateModule],
  templateUrl: './best-deal-section.component.html',
  styleUrl: './best-deal-section.component.css'
})
export class BestDealSectionComponent {

  activeType = signal<'International' | 'Domestic'>('International');

  internationalDeals = input<Deal[]>([
    {
      airline: 'Etihad', 
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Monday, 19 May 2025',
      from: 'Dammam',
      to: 'Istanbul',
      price: 'SAR 607'
    },
    {
      airline: 'Air Arabia',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Sunday, 24 May 2025',
      from: 'Jeddah',
      to: 'Kuala Lumpur',
      price: 'SAR 340'
    },
    {
      airline: 'Air Arabia',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Sunday, 24 May 2025',
      from: 'Jeddah',
      to: 'Kuala Lumpur',
      price: 'SAR 340'
    },
    {
      airline: 'Air Arabia',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Sunday, 24 May 2025',
      from: 'Jeddah',
      to: 'Kuala Lumpur',
      price: 'SAR 340'
    }
  ]);

  domesticDeals = input<Deal[]>([
    {
      airline: 'Air Arabia',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Saturday, 17 May 2025',
      from: 'Jeddah',
      to: 'Cairo',
      price: 'SAR 344'
    },
  
    {
      airline: 'Flynas',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Wednesday, 21 May 2025',
      from: 'Madinah',
      to: 'Lahore',
      price: 'SAR 290'
    },
    {
      airline: 'Air Arabia',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Sunday, 24 May 2025',
      from: 'Jeddah',
      to: 'Kuala Lumpur',
      price: 'SAR 340'
    },
    {
      airline: 'Air Arabia',
      logo: './assets/FakeImage/Air Arabia.svg',
      class: 'Economy',
      date: 'Sunday, 24 May 2025',
      from: 'Jeddah',
      to: 'Kuala Lumpur',
      price: 'SAR 340'
    }
  ]);

  setActive(type: 'International' | 'Domestic') {
    this.activeType.set(type);
  }
}
