import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { CreateClassificationRequest } from '../classification.interface';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CheckboxInputComponent } from '../../../shared/components/inputs/checkbox-input/checkbox-input.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { EmployeeService } from '../../corporate/services/employee.service';
import { ClassificationService } from '../classification.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';

@Component({
  selector: 'app-add-destination',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
    CheckboxInputComponent,
    CustomBtnComponent,
  ],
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

      const userIds = selectedUsers
        ? selectedUsers.map((id: string) => Number(id))
        : [];

      const formData: CreateClassificationRequest = {
        name: this.destinationForm.value.name,
        description: this.destinationForm.value.description,
        is_active: this.destinationForm.value.is_active,
        user_ids: userIds,
      };

      this.classificationService.createClassification(formData).subscribe({
        next: () => {
          this.save.emit(formData);
          this.onClose();
        },
        error: (error) => {
          if (error.error && error.error.errors) {
            const validationErrors = error.error.errors;
            let errorMessage = 'Validation failed:\n';
            Object.keys(validationErrors).forEach((field) => {
              errorMessage += `${field}: ${validationErrors[field].join(', ')}\n`;
            });
            alert(errorMessage);
          } else {
            this.snackbarService.error('Error creating classification. Please try again.');
          }
        },
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.destinationForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
