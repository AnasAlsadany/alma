import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { Employee, ClassificationData, CreateClassificationRequest } from '../classification.interface';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { EmployeeService } from '../../corporate/services/employee.service';
import { ClassificationService } from '../classification.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-add-destination',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, SelectInputComponent],
  templateUrl: './add-destination.component.html',
  styleUrls: ['./add-destination.component.css'],
})
export class AddDestinationComponent implements OnInit {
  @Input() isVisible = false;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<CreateClassificationRequest>();

  destinationForm: FormGroup;
  employeeOptions: SelectOption[] = [];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private classificationService: ClassificationService,
    private snackbarService: SnackbarService
  ) {
    this.destinationForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      is_active: [true],
      users: [[]],
    });
  }

  ngOnInit(): void {
    this.employeeService.getMyEmployees(1, 1000, { classification: null }).subscribe((employeesData: any) => {
      const employees = employeesData.data;

      this.employeeOptions = employees.map((employee: any) => {
        const option = {
          value: String(employee.id),
          label: employee.staff_profile.first_name + ' ' + employee.staff_profile.last_name,
        };
        return option;
      });

    });
  }
  onClose(): void {
    this.destinationForm.reset();
    this.close.emit();
  }

  onSubmit(): void {


    if (this.destinationForm.valid) {
      const selectedUsers = this.destinationForm.value.users;


      const userIds = selectedUsers ?
        selectedUsers.map((id: string) => {
          const numId = Number(id);
          return numId;
        }) : [];


      const formData: CreateClassificationRequest = {
        name: this.destinationForm.value.name,
        description: this.destinationForm.value.description,
        is_active: this.destinationForm.value.is_active,
        user_ids: userIds,
      };



      this.classificationService.createClassification(formData).subscribe({
        next: (response) => {

          this.save.emit(formData);
          this.onClose();
        },
        error: (error) => {


          // Handle validation errors
          if (error.error && error.error.errors) {
            const validationErrors = error.error.errors;

            // Show specific validation errors to user
            let errorMessage = 'Validation failed:\n';
            Object.keys(validationErrors).forEach(field => {
              errorMessage += `${field}: ${validationErrors[field].join(', ')}\n`;
            });
            alert(errorMessage);
          } else {
            this.snackbarService.error('Error creating classification. Please try again.');
          }
        }
      });
    } else {

      Object.keys(this.destinationForm.controls).forEach(key => {
        const control = this.destinationForm.get(key);
        if (control && control.errors) {
          // Field has errors
        }
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.destinationForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
