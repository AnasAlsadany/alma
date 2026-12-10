import { Component, EventEmitter, Input, Output } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { EmployeeService } from '../../corporate/services/employee.service';
import { TranslateModule } from '@ngx-translate/core';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { ClassificationService } from '../classification.service';

@Component({
  selector: 'app-add-classification',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
    CustomBtnComponent,
    TranslateModule,
  ],
  templateUrl: './add-classification.component.html',
  styleUrls: ['./add-classification.component.css'],
})
export class AddClassificationComponent {
  @Input() isVisible = false;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  classificationForm: FormGroup;
  employeeOptions: SelectOption[] = [];
  destinationOptions: SelectOption[] = [];

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private snackbarService: SnackbarService,
    private classificationService: ClassificationService
  ) {
    this.classificationForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      level: ['', [Validators.pattern(/^\d+$/)]],
      classification_id: [null],
      user_ids: [[]],
      is_active: [true]
    });
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDestinations();
  }

  loadEmployees(): void {
    this.employeeService
      .getMyEmployees(1, 1000, { classification: null })
      .subscribe((employeesData: any) => {
        const employees = employeesData.data;

        this.employeeOptions = employees.map((employee: any) => {
          const option = {
            value: String(employee.id),
            label:
              employee.staff_profile.first_name +
              ' ' +
              employee.staff_profile.last_name,
          };
          return option;
        });
      });
  }

  loadDestinations(): void {
    this.classificationService.getAllClassifications().subscribe({
      next: (response: any) => {

        const classifications = response.data || [];

        this.destinationOptions = classifications.map((classification: any) => ({
          value: classification.id,
          label: classification.name,
        }));
      },
      error: (error: any) => {
        console.error('Error loading destinations:', error);
        this.destinationOptions = [];
      }
    });
  }

  onClose(): void {
    this.classificationForm.reset();
    this.close.emit();
  }

  onSubmit(): void {
    if (this.classificationForm.valid) {
      const formData: any = {
        name: this.classificationForm.value.name,
        description: this.classificationForm.value.description,
        level: this.classificationForm.value.level,
        classification_id: this.classificationForm.value.classification_id,
        user_ids: this.classificationForm.value.user_ids,
        is_active: this.classificationForm.value.is_active,
      };

      this.classificationService.createGrade(formData).subscribe({
        next: (response: any) => {
          this.snackbarService.success('Grade created successfully');
          this.onClose();
          this.save.emit(response);
        },
        error: (error: any) => {
          console.error('Error creating grade:', error);
          this.snackbarService.error('Failed to create grade. Please try again.');
        }
      });
    } else {
      if (this.isFieldInvalid('name')) {
        this.snackbarService.error('Name is required');
      }
      if (this.isFieldInvalid('description')) {
        this.snackbarService.error('Description is required');
      }
      if (this.isFieldInvalid('level')) {
        if (this.classificationForm.get('level')?.errors?.['pattern']) {
          this.snackbarService.error('Level must be a number');
        }
      }
      if (this.isFieldInvalid('classification_id')) {
        this.snackbarService.error('Destination is required');
      }
    }
  }
  isFieldInvalid(fieldName: string): boolean {
    const field = this.classificationForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
