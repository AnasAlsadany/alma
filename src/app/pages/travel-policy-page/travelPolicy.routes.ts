import { Routes } from '@angular/router';

export const travelPolicyRoutes: Routes = [
  {
    path: 'travel-policy',
    loadComponent: () => import('./travel-policy-page.component').then(m => m.TravelPolicyPageComponent),
    title: 'Travel Policy',
  },
  {
    path: 'advance-corporate-configuration',
    loadComponent: () => import('../../feature/travel-policy-feature/advance-corporate-configuration/advance-corporate-configuration.component').then(m => m.AdvanceCorporateConfigurationComponent),
    title: 'Advance Corporate Configuration',
  },
  {
    path: 'add-travel-policy',
    loadComponent: () => import('../../feature/travel-policy-feature/add-travel-policy/add-travel-policy.component').then(m => m.AddTravelPolicyComponent),
    title: 'Add Travel Policy',
    children: [
      {
        path: '',
        redirectTo: 'flights',
        pathMatch: 'full'
      },
      {
        path: 'flights',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/flight-policy/flight-policy.component').then(m => m.FlightPolicyComponent),
        title: 'Flight Policy'
      },
      {
        path: 'hotels',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/hotel-policy/hotel-policy.component').then(m => m.HotelPolicyComponent),
        title: 'Hotel Policy'
      },
      {
        path: 'car-rental',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/car-rental-policy/car-rental-policy.component').then(m => m.CarRentalPolicyComponent),
        title: 'Car Rental Policy'
      },
      {
        path: 'train',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/train-policy/train-policy.component').then(m => m.TrainPolicyComponent),
        title: 'Train Policy'
      },
      {
        path: 'cruise',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/cruise-policy/cruise-policy.component').then(m => m.CruisePolicyComponent),
        title: 'Cruise Policy'
      },
      {
        path: 'employee',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/employee-policy/employee-policy.component').then(m => m.EmployeePolicyComponent),
        title: 'Employee Policy'
      },
      {
        path: 'insurance',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/insurance-policy/insurance-policy.component').then(m => m.InsurancePolicyComponent),
        title: 'Insurance Policy'
      },
      {
        path: 'holiday-packages',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/holiday-packages-policy/holiday-packages-policy.component').then(m => m.HolidayPackagesPolicyComponent),
        title: 'Holiday Packages Policy'
      },
      {
        path: 'visa-appointments',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/visa-appointments-policy/visa-appointments-policy.component').then(m => m.VisaAppointmentsPolicyComponent),
        title: 'Visa Appointments Policy'
      },
      {
        path: 'esim',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/esim-policy/esim-policy.component').then(m => m.EsimPolicyComponent),
        title: 'eSim Policy'
      },
      {
        path: 'excursion',
        loadComponent: () => import('../../feature/travel-policy-feature/policies/excursion-policy/excursion-policy.component').then(m => m.ExcursionPolicyComponent),
        title: 'Excursion Policy'
      }
    ]
  },
];
