import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AssignUsersRequest } from '../classification.interface';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { EmployeeService } from '../../corporate/services/employee.service';
import { ClassificationService } from '../classification.service';
import { TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-assign-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SelectInputComponent, TranslateModule  ],
  templateUrl: './assign-users.component.html',
  styleUrls: ['./assign-users.component.css'],
})
export class AssignUsersComponent implements OnInit {
  @Input() isVisible = false;
  @Input() classificationId: number | null = null;
  @Input() currentUserIds: number[] = [];
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<AssignUsersRequest>();

  assignForm: FormGroup;
  userOptions: SelectOption[] = [];
  loading = false;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private classificationService: ClassificationService
  ) {
    this.assignForm = this.fb.group({
      user_ids: [[], [Validators.required]],
    });
  }

  ngOnInit(): void {
    this.loadUsers();
    if (this.currentUserIds.length > 0) {
      this.assignForm.patchValue({
        user_ids: this.currentUserIds
      });
    }
  }

  loadUsers(): void {
    this.employeeService.getMyEmployees().subscribe((employeesData: any) => {
      const employees = employeesData.data;
      this.userOptions = employees.map((employee: any) => ({
        value: employee.id, // Use user ID instead of staff_profile.id
        label: employee.staff_profile.first_name + ' ' + employee.staff_profile.last_name,
      }));
    });
  }

  onClose(): void {
    this.assignForm.reset();
    this.close.emit();
  }

  onSubmit(): void {
    if (this.assignForm.valid && this.classificationId) {
      this.loading = true;
      const formData: AssignUsersRequest = {
        user_ids: this.assignForm.value.user_ids,
      };


      this.classificationService.assignUsersToClassification(this.classificationId, formData).subscribe({
        next: (response) => {
          this.save.emit(formData);
          this.onClose();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error assigning users:', error);

          // Handle validation errors
          if (error.error && error.error.errors) {
            const validationErrors = error.error.errors;
            console.error('Validation errors:', validationErrors);

            // Show specific validation errors to user
            let errorMessage = 'Validation failed:\n';
            Object.keys(validationErrors).forEach(field => {
              errorMessage += `${field}: ${validationErrors[field].join(', ')}\n`;
            });
            alert(errorMessage);
          } else {
            alert('Error assigning users. Please try again.');
          }

          this.loading = false;
        }
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.assignForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
