import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import { CostCenterService } from '../../api/cost-center.service';
import { extractCostCenterErrorMessage } from '../../../utils/cost-center-api-error.util';
import { CostCenterDetailStore } from '../state/cost-center-detail.store';

@Injectable({
  providedIn: 'root',
})
export class CostCenterDetailFacade {
  private readonly api = inject(CostCenterService);
  private readonly store = inject(CostCenterDetailStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly costCenter = this.store.costCenter;
  readonly loading = this.store.loading;

  loadById(id: string | null): void {
    if (!id) {
      this.showErrorToast('Cost center not found');
      this.store.setCostCenter(null);
      return;
    }

    this.store.setLoading(true);
    this.store.setCostCenter(null);

    this.api
      .getCostCenterById(id)
      .pipe(finalize(() => this.store.setLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setCostCenter(response.data ?? null);
        },
        error: (err) => {
          this.showErrorToast(
            extractCostCenterErrorMessage(err, 'Failed to load cost center details'),
          );
          this.store.setCostCenter(null);
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
