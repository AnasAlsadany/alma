import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckboxInputComponent } from '../../inputs/checkbox-input/checkbox-input.component';
import { TranslateModule } from '@ngx-translate/core';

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
  imports: [CommonModule, FormsModule, CheckboxInputComponent, TranslateModule],
  templateUrl: './services-table.component.html',
  styleUrl: './services-table.component.css'
})
export class ServicesTableComponent implements OnInit, OnChanges {
  @Input() services: ServiceAvailability[] = [];
  @Output() servicesChange = new EventEmitter<ServiceAvailability[]>();

  private readonly serviceKeyMap: Record<string, string> = {
    Flight: 'FLIGHT',
    Hotel: 'HOTEL',
    Cab: 'CAB',
    Train: 'TRAIN',
    Cruise: 'CRUISE',
    Holidays: 'HOLIDAYS',
    Insurance: 'INSURANCE',
    Visa: 'VISA',
    eSIM: 'ESIM',
    Excursion: 'EXCURSION',
  };

  constructor(private cdr: ChangeDetectorRef) {}

  getServiceLabel(service: string): string {
    return this.serviceKeyMap[service] || service;
  }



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

  onServiceChanged(): void {
    this.servicesChange.emit([...this.services]);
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
