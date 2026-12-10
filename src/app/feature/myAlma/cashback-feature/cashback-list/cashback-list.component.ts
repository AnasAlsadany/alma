import { UpperCasePipe } from '@angular/common';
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
  selector: 'app-cashback-list',
  imports: [
    PageHeadComponent,
    UpperCasePipe,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './cashback-list.component.html',
  styleUrl: './cashback-list.component.css',
})
export class CashbackListComponent {
  private readonly router = inject(Router);

  exportReport(): void {}

  addCashbackSchema(): void {
    this.router.navigate(['/alma/cashback/create-cashback-schema']);
  }
}
