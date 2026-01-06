import { Component } from '@angular/core';
import { ExpenseFeatureComponent } from '../../feature/expense-feature/expense-feature.component';

@Component({
  selector: 'app-expense-page',
  imports: [ExpenseFeatureComponent],
  templateUrl: './expense-page.component.html',
  styleUrl: './expense-page.component.css'
})
export class ExpensePageComponent {

}
