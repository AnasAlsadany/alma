import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { EmployeeCorporateComponent } from "../../../../feature/corporate/employee-corporate/employee-corporate.component";
import { NoDataComponent } from "../../../../shared/components/no-data/no-data.component";
import { Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { NoEmployeeComponent } from '../../../../shared/svg/no-employee/no-employee.component';

@Component({
  selector: 'app-employee-list',
  imports: [EmployeeCorporateComponent, RouterModule , TranslateModule , CommonModule],
  templateUrl: './employee-list.component.html',
  styleUrl: './employee-list.component.css' ,
})
export class EmployeeListComponent {
  @Input() noEmployeesFound: boolean = false;
  constructor(private router: Router) {}
  onAddEmployee() {
    this.router.navigate(['/corporate/add-employee']);
  }
  emptySvgComponent = NoEmployeeComponent;
}
