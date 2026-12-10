import { Component, input, output, computed } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

export interface VisaPlan {
  id: string;
  name: string;
  price: number;
  applyDate: string;
  useApplyNowLabel?: boolean;
  details: string[];
}

@Component({
  selector: 'app-plan-card',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './plan-card.component.html',
  styleUrl: './plan-card.component.css',
})
export class PlanCardComponent {
  readonly plan = input.required<VisaPlan>();
  readonly selectedPlanId = input<string | undefined>(undefined);
  readonly isSelected = input<boolean>(false);
  readonly select = output<VisaPlan>();

  readonly isChecked = computed(() => {
    const id = this.selectedPlanId();
    if (id !== undefined) {
      return this.plan().id === id;
    }
    return this.isSelected();
  });

  /** Guard against API returning a string instead of string[]. */
  readonly detailItems = computed(() => {
    const details = this.plan().details as string[] | string | null | undefined;
    if (Array.isArray(details)) {
      return details.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof details === 'string' && details.trim()) {
      return [details.trim()];
    }
    return [];
  });

  onSelect(): void {
    this.select.emit(this.plan());
  }
}
