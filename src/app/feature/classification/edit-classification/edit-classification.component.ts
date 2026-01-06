import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnInit,
  OnChanges,
  SimpleChanges,
  OnDestroy,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import {
  Classification,
  UpdateClassificationRequest,
} from '../classification.interface';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../shared/components/inputs/select-input/select-input.component';
import { EmployeeService } from '../../corporate/services/employee.service';
import { ClassificationService } from '../classification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-edit-classification',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, SelectInputComponent],
  templateUrl: './edit-classification.component.html',
  styleUrls: ['./edit-classification.component.css'],
})
export class EditClassificationComponent implements OnInit, OnChanges, OnDestroy {
  @Input() isVisible = false;
  @Input() initialData: any | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<UpdateClassificationRequest>();

  classificationForm: FormGroup;
  employeeOptions: SelectOption[] = [];
  destinationOptions: SelectOption[] = [];
  loading = false;
  isDestination = false; // Flag to detect if we're editing a destination
  private subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private classificationService: ClassificationService
  ) {
    this.classificationForm = this.fb.group({
      name: ['', [Validators.required]],
      description: ['', [Validators.required]],
      level: ['', [Validators.pattern(/^\d+$/)]],
      classification_id: [null],
      is_active: [true],
      user_ids: [[]],
    });
  }

  ngOnInit(): void {
    this.loadEmployees();
    this.loadDestinations();

    // Listen to service events to get the type
    this.subscription.add(
      this.classificationService.openEditModal$.subscribe(modalEvent => {
        if (modalEvent) {
          this.isDestination = modalEvent.type === 'destination';
          this.initialData = modalEvent.data;
          if (this.employeeOptions.length > 0) {
            this.populateForm();
          }
        }
      })
    );
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['initialData'] &&
      changes['initialData'].currentValue &&
      this.employeeOptions.length > 0
    ) {
      this.populateForm();
    }
  }

  private populateForm(): void {
    if (this.initialData) {


      // Handle both user_ids array and users array with full objects
      let userIds: string[] = [];

      if (
        this.initialData.users &&
        Array.isArray(this.initialData.users)
      ) {
        // If users is an array of user objects, extract the IDs
        userIds = this.initialData.users.map((user: any) => String(user.id));
      }

      this.classificationForm.patchValue({
        name: this.initialData.name,
        description: this.initialData.description,
        level: this.initialData.level,
        classification_id: this.initialData.classification_id,
        is_active: this.initialData.is_active,
        user_ids: userIds,
      });

    }
  }

  loadEmployees(): void {
    // Get all employees without classification filtering
    this.employeeService.getMyEmployees(1, 1000, { classification: null }).subscribe((employeesData: any) => {
      const employees = employeesData.data;
      this.employeeOptions = employees.map((employee: any) => ({
        value: String(employee.id),
        label:
          employee.staff_profile.first_name +
          ' ' +
          employee.staff_profile.last_name,
      }));

      this.populateForm();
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
    if (this.classificationForm.valid && this.initialData) {
      this.loading = true;

      // Convert user_ids back to numbers for API
      const userIds = this.classificationForm.value.user_ids
        ? this.classificationForm.value.user_ids.map((id: string) => Number(id))
        : [];

      const formData: any = {
        name: this.classificationForm.value.name,
        description: this.classificationForm.value.description,
        level: this.classificationForm.value.level,
        classification_id: this.classificationForm.value.classification_id,
        is_active: this.classificationForm.value.is_active,
        user_ids: userIds,
      };

      // Use different API based on whether it's a destination or grade
      const updateCall = this.isDestination
        ? this.classificationService.updateClassification(this.initialData.id, formData)
        : this.classificationService.updateGrade(this.initialData.id, formData);

      updateCall
        .subscribe({
          next: (response) => {
            this.save.emit(formData);
            this.onClose();
            this.loading = false;
          },
          error: (error) => {
            console.error('Error updating grade:', error);

            // Handle validation errors
            if (error.error && error.error.errors) {
              const validationErrors = error.error.errors;
              console.error('Validation errors:', validationErrors);

              // Show specific validation errors to user
              let errorMessage = 'Validation failed:\n';
              Object.keys(validationErrors).forEach((field) => {
                errorMessage += `${field}: ${validationErrors[field].join(
                  ', '
                )}\n`;
              });
              alert(errorMessage);
            } else {
              alert('Error updating classification. Please try again.');
            }

            this.loading = false;
          },
        });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.classificationForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
