import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { InputTextComponent } from "../../../../shared/components/inputs/input-text/input-text.component";
import { SelectInputComponent, SelectOption } from "../../../../shared/components/inputs/select-input/select-input.component";
import { CustomDatePickerComponent } from "../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component";
import { RadioInputComponent, RadioOption } from "../../../../shared/components/inputs/radio-input/radio-input.component";
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-edit-user-budget',
  imports: [TranslateModule, CommonModule, ReactiveFormsModule, CustomBtnComponent, PageHeadComponent, InputTextComponent, SelectInputComponent, CustomDatePickerComponent, RadioInputComponent],
  templateUrl: './edit-user-budget.component.html',
  styleUrl: './edit-user-budget.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class EditUserBudgetComponent implements OnInit {

  editUserBudgetForm: FormGroup;

  // Options for select components
  departmentOptions: SelectOption[] = [
    { value: 'admin', label: 'Admin' },
    { value: 'finance', label: 'Finance' },
    { value: 'sales', label: 'Sales' },
    { value: 'operations', label: 'Operations' },
    { value: 'development', label: 'Development' },
    { value: 'hr', label: 'HR' }
  ];

  policyOptions: SelectOption[] = [
    { value: 'policy1', label: 'Policy 1' },
    { value: 'policy2', label: 'Policy 2' },
    { value: 'policy3', label: 'Policy 3' }
  ];

  budgetPeriodOptions: SelectOption[] = [
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'yearly', label: 'Yearly' }
  ];

  employeeOptions: SelectOption[] = [
    { value: 'employee1', label: 'Fahad Abdullah Saud' },
    { value: 'employee2', label: 'Ahmed Saeed Mansoori' },
    { value: 'employee3', label: 'Sultan Faisal Al Jaber' },
    { value: 'employee4', label: 'Khalid Ali' }
  ];

  roleOptions: SelectOption[] = [
    { value: 'hr', label: 'HR' },
    { value: 'manager', label: 'Manager' },
    { value: 'developer', label: 'Developer' },
    { value: 'analyst', label: 'Analyst' },
    { value: 'admin', label: 'Admin' }
  ];

  allocationTypeOptions: RadioOption[] = [
    { value: 'department', label: 'DEPARTMENT' },
    { value: 'user', label: 'USER' }
  ];

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router) {
    this.editUserBudgetForm = this.fb.group({
      allocationType: ['user', [Validators.required]],
      employeeName: ['employee1', [Validators.required]],
      role: ['hr', [Validators.required]],
      department: ['admin', [Validators.required]],
      budgetName: ['Executive Travel Budget', [Validators.required, Validators.minLength(3)]],
      policy: [''],
      budgetPeriod: ['monthly', [Validators.required]],
      startDate: ['2025-06-30', [Validators.required]],
      endDate: ['2025-07-31', [Validators.required]],
      totalAmount: ['40000', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    // Load existing budget data based on route parameter
    const id = this.route.snapshot.paramMap.get('id');
    this.loadBudgetData(id);
  }

  private loadBudgetData(id: string | null): void {
    // In a real application, you would fetch the budget data from the API
    // For now, we'll use the default values set in the form
    // this.http.get(`/api/budgets/user/${id}`).subscribe(...)
  }

  onFormCancel(): void {
    this.router.navigate(['/corporate/user-budget-details', this.route.snapshot.paramMap.get('id')]);
  }

  onFormSubmit(): void {
    if (this.editUserBudgetForm.valid) {
      const formData = this.editUserBudgetForm.value;
      // Handle form submission logic here
      // this.http.put(`/api/budgets/user/${id}`, formData).subscribe({
      //   next: () => {
      //     this.router.navigate(['/corporate/user-budget-details', this.route.snapshot.paramMap.get('id')]);
      //   },
      //   error: (error) => {
      //     // Handle error
      //   }
      // });
      this.router.navigate(['/corporate/user-budget-details', this.route.snapshot.paramMap.get('id')]);
    }
  }
}
