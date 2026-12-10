import { Component, input, output } from '@angular/core';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import type { TravelInsurancePlan } from '../../mock/travel-insurance-plans.mock';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-travel-insurance-card',
  standalone: true,
  imports: [ CustomBtnComponent,TranslateModule],
  templateUrl: './travel-insurance-card.component.html',
  styleUrl: './travel-insurance-card.component.css',
})
export class TravelInsuranceCardComponent {
  readonly plan = input.required<TravelInsurancePlan>();
  readonly selectClick = output<TravelInsurancePlan>();

  onSelect(): void {
    this.selectClick.emit(this.plan());
  }
}
