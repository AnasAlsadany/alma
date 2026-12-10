
import { Routes } from '@angular/router';


export const paymentGatewayRoutes: Routes = [
  {
    path: 'payment-gateway',
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () =>
          import('./payment-gateway-feature.component').then(
            (m) => m.PaymentGatewayFeatureComponent
          ),
        title: 'Payment Gateway',
      },
      {
        path: 'add',
        loadComponent: () =>
          import('./pages/add-payment-gateway/add-payment-gateway.component').then(
            (m) => m.AddPaymentGatewayComponent
          ),
        title: 'Add Payment Gateway',
      },
      {
        path: ':id',
        loadComponent: () =>
          import('./pages/payment-gateway-details/payment-gateway-details.component').then(
            (m) => m.PaymentGatewayDetailsComponent
          ),
        title: 'Payment Gateway Details',
      },
      {
        path: ':id/edit',
        loadComponent: () =>
          import('./pages/edit-payment-gateway/edit-payment-gateway.component').then(
            (m) => m.EditPaymentGatewayComponent
          ),
        title: 'Edit Payment Gateway',
      },
    ],
    title: 'Payment Gateway',
  },
]
