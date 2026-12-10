import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import type { CostCenter } from '../services/models/cost-center-api.model';
import { CostCenterDetailFacade } from '../services/store/facade/cost-center-detail.facade';

@Component({
  selector: 'app-cost-center-details',
  imports: [TranslateModule, CustomBtnComponent, RouterLink],
  templateUrl: './cost-center-details.component.html',
  styleUrl: './cost-center-details.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CostCenterDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  readonly facade = inject(CostCenterDetailFacade);

  constructor() {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map((params) => params.get('id')),
      )
      .subscribe((id) => this.facade.loadById(id));
  }

  formatCurrency(amount: string): string {
    const value = Number(amount);
    return `SAR ${Number.isNaN(value) ? amount : value.toLocaleString()}`;
  }

  onEdit(costCenter: CostCenter): void {
    this.router.navigate(['/corporate/edit-cost-center', costCenter.id]);
  }

  getBreadcrumbTitle(costCenter: CostCenter): string {
    return `${costCenter.code} ${costCenter.invoice_profile}`;
  }
}
