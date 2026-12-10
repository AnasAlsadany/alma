import { Component, inject } from '@angular/core';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-reward-program-list-feature',
  imports: [
    PageHeadComponent,
    TranslateModule,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    CustomBtnComponent,
  ],
  templateUrl: './reward-program-list-feature.component.html',
  styleUrl: './reward-program-list-feature.component.css',
})
export class RewardProgramListFeatureComponent {
  private readonly router = inject(Router);

  setRules(): void {
    this.router.navigate(['/alma/reward-program/create-rules']);
  }
}
