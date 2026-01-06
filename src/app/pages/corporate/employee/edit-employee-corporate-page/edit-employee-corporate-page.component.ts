import { Component, OnInit, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AddEmployeeCorporateComponent } from "../../../../feature/corporate/add-employee-corporate/add-employee-corporate.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { Employee, EmployeeService } from '../../../../feature/corporate/services/employee.service';

@Component({
  selector: 'app-edit-employee-corporate-page',
  imports: [CommonModule, AddEmployeeCorporateComponent, CustomBtnComponent, PageHeadComponent, TranslateModule],
  templateUrl: './edit-employee-corporate-page.component.html',
  styleUrl: './edit-employee-corporate-page.component.css'
})
export class EditEmployeeCorporatePageComponent implements OnInit {
  @ViewChild('addEmployeeCorporate') addEmployeeCorporateComponent!: AddEmployeeCorporateComponent;

  employeeId: string | null = null;
  employeeData: Employee | null = null;
  isLoading: boolean = false;

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private employeeService: EmployeeService
  ) {}

  ngOnInit(): void {
    this.employeeId = this.route.snapshot.paramMap.get('id');
    if (this.employeeId) {
      this.loadEmployeeData(this.employeeId);
    } else {
      this.router.navigate(['/corporate/employee/list/employee']);
    }
  }

  loadEmployeeData(id: string): void {
    this.isLoading = true;

    this.employeeService.getEmployeeDetails(Number(id)).subscribe({
      next: (employee) => {
        this.employeeData = employee;
        this.isLoading = false;

        if (!this.employeeData) {
          this.router.navigate(['/corporate/employee/list/employee']);
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.router.navigate(['/corporate/employee/list/employee']);
      }
    });
  }

  onCancel(): void {
    this.router.navigate(['/corporate/employee/list/employee']);
  }

  onUpdate(): void {

    // Trigger the form submission in the child component
    if (this.addEmployeeCorporateComponent) {
      this.addEmployeeCorporateComponent.onSubmit();
    }
  }
}
