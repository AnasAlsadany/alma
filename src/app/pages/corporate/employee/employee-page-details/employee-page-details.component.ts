import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { EmployeeDetailsFeatureComponent } from "../../../../feature/corporate/employee-details-feature/employee-details-feature.component";
import { CorporateService } from '../../../../feature/corporate/corporate.service';
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";

@Component({
  selector: 'app-employee-page-details',
  imports: [EmployeeDetailsFeatureComponent, PageHeadComponent, TranslateModule, CustomBtnComponent],
  templateUrl: './employee-page-details.component.html',
  styleUrl: './employee-page-details.component.css'
})
export class EmployeePageDetailsComponent implements OnInit {
  employeeId: number | null = null;
  employeeName: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private corporateService: CorporateService,
  ) {}

  ngOnInit(): void {
    // Get employee ID from route parameters
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.employeeId = +id; // Convert string to number
        this.loadEmployeeName();
      } else {
        // If no ID provided, redirect back to employee list
        this.router.navigate(['/corporate/employee/list/employee']);
      }
    });
  }

  loadEmployeeName(): void {
    if (this.employeeId) {
      this.corporateService.getCorporateById(this.employeeId).subscribe(employee => {
        if (employee ) {
          this.employeeName = employee.name;
        }
      });
    }
  }

  getEmployeeName(): string {
    return this.employeeName;
  }

  onEdit(): void {
    this.router.navigate(['/corporate/edit-employee', this.employeeId]);

  }

  onClose(): void {
    // Navigate back to employee list when modal is closed
    this.router.navigate(['/corporate/employee/list/employee']);
  }
}
