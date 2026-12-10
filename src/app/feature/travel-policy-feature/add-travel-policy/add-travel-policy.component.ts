import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, RouterOutlet } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";

export type PolicyType =
  | 'flights'
  | 'hotels'
  | 'car-rental'
  | 'train'
  | 'cruise'
  | 'employee'
  | 'insurance'
  | 'holiday-packages'
  | 'visa-appointments'
  | 'esim'
  | 'excursion';

export interface PolicyTypeOption {
  value: PolicyType;
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-add-travel-policy',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    RouterOutlet,
    TranslateModule,
    PageHeadComponent
],
  templateUrl: './add-travel-policy.component.html',
  styleUrl: './add-travel-policy.component.css'
})
export class AddTravelPolicyComponent {
  policyTypes: PolicyTypeOption[] = [
    { value: 'flights', label: 'FLIGHTS', icon: 'fas fa-plane', route: 'flights' },
    { value: 'hotels', label: 'HOTELS', icon: 'fas fa-hotel', route: 'hotels' },
    { value: 'car-rental', label: 'CAR_RENTAL', icon: 'fas fa-car', route: 'car-rental' },
    { value: 'train', label: 'TRAIN', icon: 'fas fa-train', route: 'train' },
    { value: 'cruise', label: 'CRUISE', icon: 'fas fa-ship', route: 'cruise' },
    { value: 'employee', label: 'EMPLOYEE', icon: 'fas fa-users', route: 'employee' },
    { value: 'insurance', label: 'INSURANCE', icon: 'fas fa-shield-alt', route: 'insurance' },
    { value: 'holiday-packages', label: 'HOLIDAY_PACKAGES', icon: 'fas fa-gift', route: 'holiday-packages' },
    { value: 'visa-appointments', label: 'VISA_APPOINTMENTS', icon: 'fas fa-file-alt', route: 'visa-appointments' },
    { value: 'esim', label: 'ESIM', icon: 'fas fa-sim-card', route: 'esim' },
    { value: 'excursion', label: 'EXCURSION', icon: 'fas fa-map-marker-alt', route: 'excursion' },
  ];
}
