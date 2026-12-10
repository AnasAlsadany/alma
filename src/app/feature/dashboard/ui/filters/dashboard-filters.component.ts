import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectValue } from 'shared/components/inputs';
import { CustomBtnComponent } from 'shared/components/button/custom-btn/custom-btn.component';
import { DashboardFacade } from '../../facade/dashboard.facade';

@Component({
  selector: 'app-dashboard-filters',
  standalone: true,
  imports: [FormsModule, TranslateModule, SelectInputComponent, CustomBtnComponent],
  templateUrl: './dashboard-filters.component.html',
  styleUrl: './dashboard-filters.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardFiltersComponent {
  readonly facade = inject(DashboardFacade);
  private readonly destroyRef = inject(DestroyRef);

  onPeriodChange(value: SelectValue): void {
    const period = this.toSingleString(value);
    if (period) {
      this.facade.setPeriod(period);
    }
  }

  onCorporateAdminChange(value: SelectValue): void {
    this.facade.setFilter('corporate_admin_id', this.toSingleNumber(value));
  }

  onCorporateStaffChange(value: SelectValue): void {
    this.facade.setFilter('corporate_staff_id', this.toSingleNumber(value));
  }

  onCostCenterChange(value: SelectValue): void {
    this.facade.setFilter('cost_center_id', this.toSingleNumber(value));
  }

  onBillingEntityChange(value: SelectValue): void {
    this.facade.setFilter('billing_entity_id', this.toSingleNumber(value));
  }

  onEmployeeChange(value: SelectValue): void {
    this.facade.setFilter('employee_id', this.toSingleNumber(value));
  }

  onClassificationChange(value: SelectValue): void {
    this.facade.setFilter('classification_id', this.toSingleNumber(value));
  }

  onExport(): void {
    this.facade
      .exportCurrent()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  private toSingleString(value: SelectValue): string {
    const selected = Array.isArray(value) ? value[0] : value;
    return selected == null ? '' : String(selected);
  }

  private toSingleNumber(value: SelectValue): number | null {
    const raw = this.toSingleString(value);
    if (!raw || raw === 'all') {
      return null;
    }
    const numberValue = Number(raw);
    return Number.isFinite(numberValue) ? numberValue : null;
  }
}
