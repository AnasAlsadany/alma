import { Component } from '@angular/core';
import { AddEmployeeCorporateComponent } from "../../../../feature/corporate/add-employee-corporate/add-employee-corporate.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";

@Component({
  selector: 'app-employee-corporate-page-form',
  imports: [AddEmployeeCorporateComponent, PageHeadComponent, TranslateModule, CustomBtnComponent],
  templateUrl: './employee-corporate-page-form.component.html',
  styleUrl: './employee-corporate-page-form.component.css'
})
export class EmployeeCorporatePageFormComponent {
  constructor(private router: Router) {}

  onCancel(): void {
    this.router.navigate(['/corporate/employee/list/employee']);
  }
}
