import { Component } from '@angular/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import {
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-cashback-list',
  imports: [
    PageHeadComponent,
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
  exportReport() {
    // Export report implementation
  }

  constructor(private router: Router) {}

  addCashbackSchema() {
    this.router.navigate(['/alma/cashback/create-cashback-schema']);
  }
}
