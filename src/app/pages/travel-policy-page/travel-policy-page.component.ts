import { Component } from '@angular/core';
import { TravelPolicyFeatureComponent } from 'src/app/feature/travel-policy-feature/travel-policy-feature.component';

@Component({
  selector: 'app-travel-policy-page',
  standalone: true,
  imports: [TravelPolicyFeatureComponent],
  templateUrl: './travel-policy-page.component.html',
  styleUrl: './travel-policy-page.component.css'
})
export class TravelPolicyPageComponent {

}
