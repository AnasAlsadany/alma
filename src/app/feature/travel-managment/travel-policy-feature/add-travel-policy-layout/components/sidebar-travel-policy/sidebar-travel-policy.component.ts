import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { AddTravelPolicyStateService } from '../../add-travel-policy-state.service';

export interface SidebarNavItem {
  path: string;
  labelKey: string;
  icon: string;
}

@Component({
  selector: 'app-sidebar-travel-policy',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule],
  templateUrl: './sidebar-travel-policy.component.html',
  styleUrl: './sidebar-travel-policy.component.css',
})
export class SidebarTravelPolicyComponent {
  protected readonly state = inject(AddTravelPolicyStateService);

  readonly navItems: SidebarNavItem[] = [
    { path: 'flights', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.FLIGHTS', icon: '/assets/icons/ic_flights.svg' },
    { path: 'hotels', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.HOTELS', icon: '/assets/icons/ic_hotel.svg' },
    { path: 'car-rental', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.CAR_RENTAL', icon: '/assets/icons/ic_cab.svg' },
    { path: 'train', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.TRAIN', icon: '/assets/icons/Railway Station.svg' },
    { path: 'cruise', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.CRUISE', icon: '/assets/icons/ic_cruise.svg' },
    { path: 'employee', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.EMPLOYEE', icon: '/assets/icons/employe.svg' },
    { path: 'insurance', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.INSURANCE', icon: '/assets/icons/ic_insurance.svg' },
    { path: 'holiday-packages', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.HOLIDAY_PACKAGES', icon: '/assets/icons/ic_holidays.svg' },
    { path: 'visa-appointments', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.VISA_APPOINTMENTS', icon: '/assets/icons/ic_visa.svg' },
    { path: 'esim', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.ESIM', icon: '/assets/icons/ic_eSim.svg' },
    { path: 'excursion', labelKey: 'ADD_TRAVEL_POLICY_LAYOUT.SIDEBAR.EXCURSION', icon: '/assets/icons/ic_excursion.svg' },
  ];

  isSelectable(path: string): boolean {
    return this.state.isSidebarSectionSelectable(path);
  }
}
