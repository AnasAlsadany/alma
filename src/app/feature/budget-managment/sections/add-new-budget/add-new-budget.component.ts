import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { InputTextComponent } from "../../../../shared/components/inputs/input-text/input-text.component";
import { SelectInputComponent, SelectOption } from "../../../../shared/components/inputs/select-input/select-input.component";
import { CustomDatePickerComponent } from "../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component";
import { RadioInputComponent, RadioOption } from "../../../../shared/components/inputs/radio-input/radio-input.component";
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-add-new-budget',
  imports: [TranslateModule, FormsModule, CommonModule, ReactiveFormsModule, CustomBtnComponent, PageHeadComponent, InputTextComponent, SelectInputComponent, CustomDatePickerComponent, RadioInputComponent],
  templateUrl: './add-new-budget.component.html',
  styleUrl: './add-new-budget.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class AddNewBudgetComponent {

  addNewBudgetForm: FormGroup;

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
    { value: 'employee1', label: 'Employee 1' },
    { value: 'employee2', label: 'Employee 2' },
    { value: 'employee3', label: 'Employee 3' },
    { value: 'employee4', label: 'Employee 4' }
  ];

  allocationTypeOptions: RadioOption[] = [
    { value: 'department', label: 'DEPARTMENT' },
    { value: 'user', label: 'USER' }
  ];

  constructor(private fb: FormBuilder, private router: Router) {
    this.addNewBudgetForm = this.fb.group({
      allocationType: ['department', [Validators.required]],
      department: ['', [Validators.required]],
      budgetName: ['', [Validators.required, Validators.minLength(3)]],
      policy: [''],
      budgetPeriod: ['', [Validators.required]],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      totalAmount: ['', [Validators.required, Validators.min(0)]]
    });

    // Initialize with one employee form
    this.addEmployee();
  }

  onFormCancel(): void {
    this.addNewBudgetForm.reset();
    this.employeeForms.set([]);
    this.router.navigate(['/corporate/budget']);
  }

  onFormSubmit(): void {
    if (this.addNewBudgetForm.valid && this.areEmployeeFormsValid()) {
      const formData = {
        ...this.addNewBudgetForm.value,
        employees: this.employeeForms().map(form => form.value)
      };
      // Handle form submission logic here
      // this.http.post('/api/budgets', formData).subscribe(...)
    }
  }

  areEmployeeFormsValid(): boolean {
    return this.employeeForms().every(form => form.valid);
  }

  employeeForms = signal<FormGroup[]>([]);

  addEmployee(): void {
    const employeeForm = this.fb.group({
      name: ['', [Validators.required]],
      grade: [''],
      amount: ['', [Validators.required, Validators.min(0)]]
    });
    this.employeeForms.update(forms => [...forms, employeeForm]);
  }

  removeEmployeeForm(index: number): void {
    if (this.employeeForms().length > 1) {
      this.employeeForms.update(forms => forms.filter((_, i) => i !== index));
    }
  }

  onEmployeeSelected(employeeValue: string | number | (string | number)[], index: number): void {
    // When employee is selected, automatically set the grade
    const value = Array.isArray(employeeValue) ? employeeValue[0] : employeeValue;
    const selectedEmployee = this.employeeOptions.find(emp => emp.value === value);
    if (selectedEmployee) {
      // You can add grade mapping logic here
      const randomGrade = 'Grade ' + String.fromCharCode(65 + Math.floor(Math.random() * 5)); // Random grade A-E
      const forms = this.employeeForms();
      if (forms[index]) {
        forms[index].get('grade')?.setValue(randomGrade);
      }
    }
  }
}
