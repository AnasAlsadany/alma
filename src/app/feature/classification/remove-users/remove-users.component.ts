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
  selector: 'app-remove-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SelectInputComponent, TranslateModule  ],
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
      // Filter to only show users that are currently assigned to this classification
      this.userOptions = employees
        .filter((employee: any) => this.currentUserIds.includes(employee.id))
        .map((employee: any) => ({
          value: employee.id, // Use user ID instead of staff_profile.id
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
        next: (response) => {
          this.save.emit(formData);
          this.onClose();
          this.loading = false;
        },
        error: (error) => {
          console.error('Error removing users:', error);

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
            alert('Error removing users. Please try again.');
          }

          this.loading = false;
        }
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.removeForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
