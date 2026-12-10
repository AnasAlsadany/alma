import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import type { InsurancePlan } from '../../../../shared/models/insurance-plan.model';

@Component({
  selector: 'app-insurance-plan-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './insurance-plan-card.component.html',
  styleUrl: './insurance-plan-card.component.scss',
})
export class InsurancePlanCardComponent {
  @Input({ required: true }) plan!: InsurancePlan;
  @Output() selectPlan = new EventEmitter<InsurancePlan>();
  @Output() viewDetails = new EventEmitter<InsurancePlan>();

  onSelect(): void {
    this.selectPlan.emit(this.plan);
  }

  onViewDetails(): void {
    this.viewDetails.emit(this.plan);
  }
}
