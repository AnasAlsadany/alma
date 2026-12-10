import { Component, inject } from '@angular/core';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { HelpCenterSvgComponent } from "shared/svg/help-center-svg/help-center-svg.component";
import { Router } from '@angular/router';

@Component({
  selector: 'app-help-center-feature',
  imports: [PageHeadComponent, TranslateModule, HelpCenterSvgComponent],
  templateUrl: './help-center-feature.component.html',
  styleUrl: './help-center-feature.component.css'
})
export class HelpCenterFeatureComponent {

  svgnameComp: string = 'getting-started';
  private router = inject(Router);

  component: any[] = [
    {
      name: 'getting-started',
      description: 'getting-started-description',
      route: 'getting-started'
    }, {
      name: 'manage-invoice-profile',
      description: 'manage-invoice-profile-description',
      route: 'manage-invoice-profile'
    }, {
      name: 'manage-cost-center',
      description: 'manage-cost-center-description',
      route: 'manage-cost-center'
    }, {
      name: 'manage-grade',
      description: 'manage-grade-description',
      route: 'manage-grade'
    }, {
      name: 'manage-employees',
      description: 'manage-employees-description',
      route: 'manage-employees'
    },
    {
      name: 'manage-travel-policy',
      description: 'manage-travel-policy-description',
      route: 'manage-travel-policy'
    }, {
      name: 'manage-approval-flow',
      description: 'manage-approval-flow-description',
      route: 'manage-approval-flow'
    }, {
      name: 'manage-duty-of-care',
      description: 'manage-duty-of-care-description',
      route: 'manage-duty-of-care'
    }, {
      name: 'manage-concierge',
      description: 'manage-concierge-description',
      route: 'manage-concierge'
    }, {
      name: 'flights',
      description: 'flights-description',
      route: 'flights'
    }, {
      name: 'manage-reports',
      description: 'manage-reports-description',
      route: 'manage-reports'
    }, {
      name: 'manage-trips',
      description: 'manage-trips-description',
      route: 'manage-trips'
    }, {
      name: 'spend-analyzer',
      description: 'spend-analyzer-description',
      route: 'spend-analyzer'
    }, {
      name: 'guest-bookings',
      description: 'guest-bookings-description',
      route: 'guest-bookings'
    }, {
      name: 'trip-purpose',
      description: 'trip-purpose-description',
      route: 'trip-purpose'
    }, {
      name: 'custom-field',
      description: 'custom-field-description',
      route: 'custom-field'
    }, {
      name: 'find-solution',
      description: 'find-solution-description',
      route: 'find-solution'
    }
  ]


  onCardClick(name: string) {
    this.router.navigate(['/corporate', name]);
  }
}
