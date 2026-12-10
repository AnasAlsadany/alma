import {
  ChangeDetectionStrategy,
  Component,
  inject,
  viewChild,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CostCenterFormComponent } from '../components/cost-center-form/cost-center-form.component';
import type { CostCenterPayload } from '../services/models/cost-center-api.model';
import { CostCenterFormFacade } from '../services/store/facade/cost-center-form.facade';

@Component({
  selector: 'app-add-cost-center',
  imports: [
    TranslateModule,
    CustomBtnComponent,
    PageHeadComponent,
    CostCenterFormComponent,
  ],
  templateUrl: './add-cost-center.component.html',
  styleUrl: './add-cost-center.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AddCostCenterComponent {
  private readonly router = inject(Router);
  readonly formFacade = inject(CostCenterFormFacade);

  readonly costCenterForm = viewChild(CostCenterFormComponent);

  onFormCancel(): void {
    this.router.navigate(['/corporate/cost-center']);
  }

  onFormSubmit(): void {
    this.costCenterForm()?.submit();
  }

  onSave(payload: CostCenterPayload): void {
    this.formFacade.create(payload, () => {
      this.router.navigate(['/corporate/cost-center']);
    });
  }
}
