import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "shared/components/button/custom-btn/custom-btn.component";
import { SelectInputComponent, SelectOption } from "shared/components/inputs";

@Component({
  selector: 'app-travel-policy-feature',
  standalone: true,
  imports: [PageHeadComponent, TranslateModule, CustomBtnComponent, SelectInputComponent],
  templateUrl: './travel-policy-feature.component.html',
  styleUrl: './travel-policy-feature.component.css'
})
export class TravelPolicyFeatureComponent {
  travelPolicyOptions: SelectOption[] = [
    {
      label: '1hr',
      value: '1hr'
    },
    {
      label: '2hr',
      value: '2hr'
    },
    {
      label: '3hr',
      value: '3hr'
    },
    {
      label: '4hr',
      value: '4hr'
    }
  ];

  constructor(private router: Router) { }

  navigateToAdvanceConfiguration(): void {
    this.router.navigate(['/corporate/advance-corporate-configuration']);
  }
  navigateToAddTravelPolicy(): void {
    this.router.navigate(['/corporate/add-travel-policy']);
  }
}
