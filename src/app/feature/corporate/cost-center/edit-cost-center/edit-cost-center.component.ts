import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { map } from 'rxjs/operators';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CostCenterFormComponent } from '../components/cost-center-form/cost-center-form.component';
import type { CostCenterPayload } from '../services/models/cost-center-api.model';
import { CostCenterDetailFacade } from '../services/store/facade/cost-center-detail.facade';
import { CostCenterFormFacade } from '../services/store/facade/cost-center-form.facade';

@Component({
  selector: 'app-edit-cost-center',
  imports: [
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
    CostCenterFormComponent,
  ],
  templateUrl: './edit-cost-center.component.html',
  styleUrl: './edit-cost-center.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditCostCenterComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly detailFacade = inject(CostCenterDetailFacade);
  readonly formFacade = inject(CostCenterFormFacade);
  readonly costCenterForm = viewChild(CostCenterFormComponent);

  constructor() {
    this.route.paramMap
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        map((params) => params.get('id')),
      )
      .subscribe((id) => this.detailFacade.loadById(id));
  }

  onFormCancel(): void {
    const id = this.detailFacade.costCenter()?.id;
    this.router.navigate(
      id ? ['/corporate/cost-center-details', id] : ['/corporate/cost-center'],
    );
  }

  onFormSubmit(): void {
    this.costCenterForm()?.submit();
  }

  onSave(payload: CostCenterPayload): void {
    const id = this.detailFacade.costCenter()?.id;
    if (!id) {
      return;
    }

    this.formFacade.update(id, payload, () => {
      this.router.navigate(['/corporate/cost-center-details', id]);
    });
  }
}
