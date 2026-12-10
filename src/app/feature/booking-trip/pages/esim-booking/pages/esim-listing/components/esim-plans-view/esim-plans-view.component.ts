import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { EsimPlan } from '../../../../shared/models/esim-plan.model';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';


@Component({
  selector: 'app-esim-plans-view',
  standalone: true,
  imports: [CustomBtnComponent, TranslateModule],
  templateUrl: './esim-plans-view.component.html',
  styleUrl: './esim-plans-view.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class EsimPlansViewComponent {
  readonly plans = input.required<EsimPlan[]>();

  readonly planSelected = output<EsimPlan>();

  readonly backClicked = output<void>();

  onBackClick(): void {
    this.backClicked.emit();
  }

  onPlanClick(plan: EsimPlan): void {
    this.planSelected.emit(plan);
  }
}
