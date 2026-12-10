import { Component, ChangeDetectionStrategy } from '@angular/core';
import { PageHeadComponent } from "../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "../../shared/components/button/custom-btn/custom-btn.component";
import { RouterOutlet, RouterLinkActive, RouterLink, Router } from '@angular/router';

@Component({
  selector: 'app-budget-managment',
  imports: [PageHeadComponent, TranslateModule, CustomBtnComponent, RouterLink , RouterOutlet, RouterLinkActive],
  templateUrl: './budget-managment.component.html',
  styleUrl: './budget-managment.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class BudgetManagmentComponent {
  constructor(private router: Router) {}
  
  navigateToAddBudget(): void {
    this.router.navigate(['/corporate/add-budget']);
  } 
}
