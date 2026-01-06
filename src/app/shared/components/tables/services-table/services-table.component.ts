import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ServiceAvailability {
  service: string;
  business: boolean;
  guest: boolean;
  personal: boolean;
  lta: boolean;
}

@Component({
  selector: 'app-services-table',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './services-table.component.html',
  styleUrl: './services-table.component.css'
})
export class ServicesTableComponent implements OnInit, OnChanges {
  @Input() services: ServiceAvailability[] = [];
  @Output() servicesChange = new EventEmitter<ServiceAvailability[]>();

  constructor(private cdr: ChangeDetectorRef) {}



  ngOnInit() {
    // Ensure we always have services to display
    if (this.services.length === 0) {
      this.initializeDefaultServices();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['services']) {
      // If services input is empty, initialize with defaults
      if (!this.services || this.services.length === 0) {
        this.initializeDefaultServices();
      }

      this.cdr.detectChanges();
    }
  }

  private initializeDefaultServices() {
    this.services = [
      { service: 'Flight', business: false, guest: false, personal: false, lta: false },
      { service: 'Hotel', business: false, guest: false, personal: false, lta: false },
      { service: 'Cab', business: false, guest: false, personal: false, lta: false },
      { service: 'Train', business: false, guest: false, personal: false, lta: false },
      { service: 'Cruise', business: false, guest: false, personal: false, lta: false },
      { service: 'Holidays', business: false, guest: false, personal: false, lta: false },
      { service: 'Insurance', business: false, guest: false, personal: false, lta: false },
      { service: 'Visa', business: false, guest: false, personal: false, lta: false },
      { service: 'eSIM', business: false, guest: false, personal: false, lta: false },
      { service: 'Excursion', business: false, guest: false, personal: false, lta: false }
    ];
  }

  toggleService(serviceIndex: number, category: keyof Omit<ServiceAvailability, 'service'>) {
    if (this.services[serviceIndex]) {
      this.services[serviceIndex][category] = !this.services[serviceIndex][category];
      this.servicesChange.emit([...this.services]);
    }
  }

  toggleAllServices(category: keyof Omit<ServiceAvailability, 'service'>, value: boolean) {
    this.services.forEach(service => {
      service[category] = value;
    });
    this.servicesChange.emit([...this.services]);
  }

  getCategoryCount(category: keyof Omit<ServiceAvailability, 'service'>): number {
    return this.services.filter(service => service[category]).length;
  }

  getTotalServices(): number {
    return this.services.length;
  }
}
