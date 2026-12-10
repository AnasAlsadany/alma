import { inject, Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { finalize } from 'rxjs';
import type { CostCenterPayload } from '../../models/cost-center-api.model';
import { extractCostCenterErrorMessage } from '../../../utils/cost-center-api-error.util';
import { CostCenterService } from '../../api/cost-center.service';
import { CostCenterFormStore } from '../state/cost-center-form.store';

@Injectable({
  providedIn: 'root',
})
export class CostCenterFormFacade {
  private readonly api = inject(CostCenterService);
  private readonly store = inject(CostCenterFormStore);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly formOptions = this.store.formOptions;
  readonly optionsLoading = this.store.optionsLoading;
  readonly saving = this.store.saving;

  loadFormOptions(): void {
    this.store.setOptionsLoading(true);

    this.api
      .getFormOptions()
      .pipe(finalize(() => this.store.setOptionsLoading(false)))
      .subscribe({
        next: (response) => {
          this.store.setFormOptions(response.data);
        },
        error: (err) => {
          this.showErrorToast(
            extractCostCenterErrorMessage(err, 'Failed to load form options'),
          );
          this.store.setFormOptions(null);
        },
      });
  }

  create(payload: CostCenterPayload, onSuccess: () => void): void {
    this.store.setSaving(true);

    this.api
      .createCostCenters({ cost_centers: [payload] })
      .pipe(finalize(() => this.store.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('SAVE') || 'Saved successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          onSuccess();
        },
        error: (err) => {
          this.showErrorToast(
            extractCostCenterErrorMessage(err, 'Failed to create cost center'),
          );
        },
      });
  }

  update(id: number | string, payload: CostCenterPayload, onSuccess: () => void): void {
    this.store.setSaving(true);

    this.api
      .updateCostCenter(id, payload)
      .pipe(finalize(() => this.store.setSaving(false)))
      .subscribe({
        next: () => {
          this.toastr.success(
            this.translate.instant('UPDATE') || 'Updated successfully',
            this.translate.instant('SUCCESS') || 'Success',
          );
          onSuccess();
        },
        error: (err) => {
          this.showErrorToast(
            extractCostCenterErrorMessage(err, 'Failed to update cost center'),
          );
        },
      });
  }

  private showErrorToast(message: string): void {
    this.toastr.error(message, this.translate.instant('ERROR') || 'Error');
  }
}
