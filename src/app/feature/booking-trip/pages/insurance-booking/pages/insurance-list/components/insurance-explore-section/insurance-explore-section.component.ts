import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { InsurancePlanCardComponent } from '../insurance-plan-card/insurance-plan-card.component';
import type { InsurancePlan } from '../../../../shared/models/insurance-plan.model';

@Component({
  selector: 'app-insurance-explore-section',
  standalone: true,
  imports: [CommonModule, TranslateModule, InsurancePlanCardComponent],
  templateUrl: './insurance-explore-section.component.html',
  styleUrl: './insurance-explore-section.component.css',
})
export class InsuranceExploreSectionComponent {
  @Input({ required: true }) plans: InsurancePlan[] = [];
  @Input() currentPage = 1;
  @Input() totalPages = 1;

  @Output() selectPlan = new EventEmitter<InsurancePlan>();
  @Output() viewDetails = new EventEmitter<InsurancePlan>();
  @Output() pageChange = new EventEmitter<number>();

  onSelect(plan: InsurancePlan): void {
    this.selectPlan.emit(plan);
  }

  onViewDetails(plan: InsurancePlan): void {
    this.viewDetails.emit(plan);
  }

  onPageChange(page: number): void {
    this.pageChange.emit(page);
  }
}
