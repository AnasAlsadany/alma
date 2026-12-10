import { Routes } from '@angular/router';

import { flightFirstWizardSectionGuard } from './guards/flight-first-wizard-section.guard';

const guardedSection = {
  canActivate: [flightFirstWizardSectionGuard],
};

export const addTravelPolicyRoutes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./add-travel-policy-layout.component').then((m) => m.AddTravelPolicyLayoutComponent),
    children: [
      { path: '', redirectTo: 'flights', pathMatch: 'full' },
      {
        path: 'flights',
        loadComponent: () =>
          import('./sections/flight-travel-policy-form').then((m) => m.FlightTravelPolicyFormComponent),
      },
      {
        path: 'hotels',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/hotel-travel-policy').then((m) => m.HotelTravelPolicyComponent),
      },
      {
        path: 'car-rental',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/car-travel-policy').then((m) => m.CarTravelPolicyComponent),
      },
      {
        path: 'train',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/train-travel-policy').then((m) => m.TrainTravelPolicyComponent),
      },
      {
        path: 'cruise',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/cruise-travel-policy').then((m) => m.CruiseTravelPolicyComponent),
      },
      {
        path: 'employee',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/employee-travel-policy').then((m) => m.EmployeeTravelPolicyComponent),
      },
      {
        path: 'insurance',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/insurance-travel-policy').then((m) => m.InsuranceTravelPolicyComponent),
      },
      {
        path: 'holiday-packages',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/holiday-travel-policy').then((m) => m.HolidayTravelPolicyComponent),
      },
      {
        path: 'visa-appointments',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/visa-travel-policy').then((m) => m.VisaTravelPolicyComponent),
      },
      {
        path: 'esim',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/e-sim-travel-policy').then((m) => m.ESimTravelPolicyComponent),
      },
      {
        path: 'excursion',
        ...guardedSection,
        loadComponent: () =>
          import('./sections/excursion-travel-policy').then((m) => m.ExcursionTravelPolicyComponent),
      },
    ],
  },
];
