import { Routes } from '@angular/router';
import { authRoutes } from './feature/Auth/auth.routes';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { almaRoutes } from './pages/myAlma/alma.routes';
import { corporateRoutes } from './pages/corporate/corporate.routes';
import { staffRoutes } from './pages/staff/staff.routes';
import { RoleRedirectComponent } from './pages/role-redirect/role-redirect.component';
import {
  adminGuard,
  corporateGuard,
  staffGuard,
} from './core/guards/role.guard';
import { authGuard } from './core/guards/auth.guard';
import { InvoiceCardComponent } from './feature/allbooking/allbooking-details/invoice-card/invoice-card.component';

export const routes: Routes = [
  {
    path: '',
    component: RoleRedirectComponent,
    canActivate: [authGuard],
  },

  {
    path: 'alma',
    component: MainLayoutComponent,
    canActivate: [adminGuard, authGuard],
    canActivateChild: [adminGuard, authGuard],
    children: [...almaRoutes],
  },
  {
    path: 'corporate',
    component: MainLayoutComponent,
    canActivate: [corporateGuard, authGuard],
    canActivateChild: [corporateGuard, authGuard],
    children: [...corporateRoutes],
  },
  {
    path: 'staff',
    component: MainLayoutComponent,
    canActivate: [staffGuard, authGuard],
    canActivateChild: [staffGuard, authGuard],
    children: [...staffRoutes],
  },

  ...authRoutes,
  {
    path: 'invoice/:id',
    component: InvoiceCardComponent,
    title: 'Invoice',
  },
];
