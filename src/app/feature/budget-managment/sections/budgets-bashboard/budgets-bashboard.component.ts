import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { NoDataComponent } from "../../../../shared/components/no-data/no-data.component";
import { CommonModule } from "@angular/common";
import { TranslateModule } from "@ngx-translate/core";
import { BudgetsNotfoundComponent } from '../../../../shared/svg/budgets-notfound/budgets-notfound.component';
import { ChartComponent } from "./chart/chart.component";
import { BookingDetailsComponent } from "./booking-details/booking-details.component";
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-budgets-bashboard',
  imports: [NoDataComponent, CommonModule, TranslateModule, ChartComponent, BookingDetailsComponent],
  templateUrl: './budgets-bashboard.component.html',
  styleUrl: './budgets-bashboard.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class BudgetsBashboardComponent {
  noData = signal<boolean>(false);
  BudgetNotfoundComponent = BudgetsNotfoundComponent;
  
  constructor(private router: Router) {}
  
  navigateToAddBudget(): void {
    this.router.navigate(['/corporate/add-budget']);
  }
}
