import { Component, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { InputTextComponent } from "../../../../shared/components/inputs/input-text/input-text.component";
import { SelectInputComponent, SelectOption } from "../../../../shared/components/inputs/select-input/select-input.component";
import { CustomDatePickerComponent } from "../../../../shared/components/inputs/custom-date-picker/custom-date-picker.component";
import { RadioInputComponent, RadioOption } from "../../../../shared/components/inputs/radio-input/radio-input.component";
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-edit-department-budget',
  imports: [TranslateModule, FormsModule, CommonModule, ReactiveFormsModule, CustomBtnComponent, PageHeadComponent, InputTextComponent, SelectInputComponent, CustomDatePickerComponent, RadioInputComponent],
  templateUrl: './edit-department-budget.component.html',
  styleUrl: './edit-department-budget.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class EditDepartmentBudgetComponent implements OnInit {

  editDepartmentBudgetForm: FormGroup;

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

  allocationTypeOptions: RadioOption[] = [
    { value: 'department', label: 'DEPARTMENT' },
    { value: 'user', label: 'USER' }
  ];

  employeeForms = signal<FormGroup[]>([]);

  constructor(private fb: FormBuilder, private route: ActivatedRoute, private router: Router) {
    this.editDepartmentBudgetForm = this.fb.group({
      allocationType: ['department', [Validators.required]],
      department: ['admin', [Validators.required]],
      budgetName: ['Executive Travel Budget', [Validators.required, Validators.minLength(3)]],
      policy: [''],
      budgetPeriod: ['monthly', [Validators.required]],
      startDate: ['2025-06-30', [Validators.required]],
      endDate: ['2025-07-31', [Validators.required]],
      totalAmount: ['100000', [Validators.required, Validators.min(0)]]
    });

    // Initialize with existing employee forms
    this.initializeEmployeeForms();
  }

  ngOnInit() {
    // Load existing budget data based on route parameter
    const id = this.route.snapshot.paramMap.get('id');
    this.loadBudgetData(id);
  }

  private initializeEmployeeForms() {
    // Initialize with existing employees
    const existingEmployees = [
      { name: 'employee1', grade: 'F', amount: '40000' },
      { name: 'employee2', grade: 'F', amount: '30000' },
      { name: 'employee3', grade: 'F', amount: '15000' }
    ];

    existingEmployees.forEach(emp => {
      const employeeForm = this.fb.group({
        name: [emp.name, [Validators.required]],
        grade: [emp.grade],
        amount: [emp.amount, [Validators.required, Validators.min(0)]]
      });
      this.employeeForms.update(forms => [...forms, employeeForm]);
    });
  }

  private loadBudgetData(id: string | null): void {
    // In a real application, you would fetch the budget data from the API
    // For now, we'll use the default values set in the form
    // this.http.get(`/api/budgets/department/${id}`).subscribe(...)
  }

  onFormCancel(): void {
    this.router.navigate(['/corporate/department-allocation-details', this.route.snapshot.paramMap.get('id')]);
  }

  onFormSubmit(): void {
    if (this.editDepartmentBudgetForm.valid && this.areEmployeeFormsValid()) {
      const formData = {
        ...this.editDepartmentBudgetForm.value,
        employees: this.employeeForms().map(form => form.value)
      };
      // Handle form submission logic here
      // this.http.put(`/api/budgets/department/${id}`, formData).subscribe({
      //   next: () => {
      //     this.router.navigate(['/corporate/department-allocation-details', this.route.snapshot.paramMap.get('id')]);
      //   },
      //   error: (error) => {
      //     // Handle error
      //   }
      // });
      this.router.navigate(['/corporate/department-allocation-details', this.route.snapshot.paramMap.get('id')]);
    }
  }

  areEmployeeFormsValid(): boolean {
    return this.employeeForms().every(form => form.valid);
  }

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
    const value = Array.isArray(employeeValue) ? employeeValue[0] : employeeValue;
    const selectedEmployee = this.employeeOptions.find(emp => emp.value === value);
    if (selectedEmployee) {
      const randomGrade = 'Grade ' + String.fromCharCode(65 + Math.floor(Math.random() * 5));
      const forms = this.employeeForms();
      if (forms[index]) {
        forms[index].get('grade')?.setValue(randomGrade);
      }
    }
  }
}
