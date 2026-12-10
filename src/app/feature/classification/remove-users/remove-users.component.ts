import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { AssignUsersRequest } from '../classification.interface';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { EmployeeService } from '../../corporate/services/employee.service';
import { ClassificationService } from '../classification.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-remove-users',
  standalone: true,
  imports: [ReactiveFormsModule, SelectInputComponent, CustomBtnComponent, TranslateModule],
  templateUrl: './remove-users.component.html',
  styleUrls: ['./remove-users.component.css'],
})
export class RemoveUsersComponent implements OnInit {
  @Input() isVisible = false;
  @Input() classificationId: number | null = null;
  @Input() currentUserIds: number[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<AssignUsersRequest>();

  removeForm: FormGroup;
  userOptions: SelectOption[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private classificationService: ClassificationService
  ) {
    this.removeForm = this.fb.group({
      user_ids: [[], [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadCurrentUsers();
  }

  loadCurrentUsers(): void {
    this.employeeService.getMyEmployees().subscribe((employeesData: any) => {
      const employees = employeesData.data;
      this.userOptions = employees
        .filter((employee: any) => this.currentUserIds.includes(employee.id))
        .map((employee: any) => ({
          value: employee.id,
          label: employee.staff_profile.first_name + ' ' + employee.staff_profile.last_name,
        }));
    });
  }

  onClose(): void {
    this.removeForm.reset();
    this.close.emit();
  }

  onSubmit(): void {
    if (this.removeForm.valid && this.classificationId) {
      this.loading = true;
      const formData: AssignUsersRequest = {
        user_ids: this.removeForm.value.user_ids,
      };

      this.classificationService.removeUsersFromClassification(this.classificationId, formData).subscribe({
        next: () => {
          this.save.emit(formData);
          this.onClose();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error removing users:', error);

          if (error.error && error.error.errors) {
            const validationErrors = error.error.errors;
            let errorMessage = 'Validation failed:\n';
            Object.keys(validationErrors).forEach((field) => {
              errorMessage += `${field}: ${validationErrors[field].join(', ')}\n`;
            });
            alert(errorMessage);
          } else {
            alert('Error removing users. Please try again.');
          }

          this.loading = false;
        },
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.removeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
