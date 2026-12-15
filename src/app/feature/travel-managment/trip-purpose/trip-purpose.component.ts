import { Component, OnInit, OnDestroy } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SelectInputComponent } from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../shared/components/inputs/textarea-input/textarea-input.component';
import { TripPurposeService } from './trip-purpose.service';
import { Subscription } from 'rxjs';
import { SnackbarService } from '../../../shared/components/snackbar';
import { EmployeeService } from '../../corporate/services/employee.service';
import { AuthService } from '../../Auth/auth.service';
import { ProfileService } from '../../profile/profile.service';

@Component({
  selector: 'app-trip-purpose-feature',
  imports: [
    ReactiveFormsModule,
    PageHeadComponent,
    TranslateModule,
    CustomBtnComponent,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
  ],
  templateUrl: './trip-purpose.component.html',
  styleUrl: './trip-purpose.component.css',
})
export class TripPurposeFeatureComponent implements OnInit, OnDestroy {
  showCreateModal: boolean = false;
  tripPurposeForm: FormGroup;
  loading = false;
  userRole: string = 'user';
  userOptions: { value: any; label: string }[] = [];
  fieldErrors: Record<string, string> = {};
  private subscription = new Subscription();

  tripsFor = [
    { value: 'business', label: 'BUSINESS' },
    { value: 'personal', label: 'PERSONAL' },
    { value: 'lta', label: 'LTA' },
    { value: 'guest', label: 'GUEST' },
  ];

  constructor(
    private fb: FormBuilder,
    private tripPurposeService: TripPurposeService,
    private snackbarService: SnackbarService,
    private corporateService: EmployeeService,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    this.tripPurposeForm = this.fb.group({
      user_id: [''],
      trip_for: ['', Validators.required],
      trip_code: ['', Validators.required],
      trip_purpose_type: ['', Validators.required],
      trip_purpose_description: ['', Validators.required],
      mandatory_for_all_trips: [false],
    });
  }

  ngOnInit(): void {
    this.getAllTripPurposes();
    this.loadTripForOptions();

    const user = this.authService.getCurrentUser();
    if (user && user.role) {
      this.userRole = user.role;
      this.applyRoleLogic();
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.userRole = res.role || res.user?.role || 'user';
          this.applyRoleLogic();
        }
      });
    }
  }

  private applyRoleLogic(): void {
    if (this.userRole === 'corporate_admin') {
      this.tripPurposeForm.get('user_id')?.setValidators([Validators.required]);
      this.getUserOptions();
    }
  }

  getUserOptions(searchValue?: string): void {
    const filters = searchValue ? { name: searchValue } : undefined;
    this.corporateService.getMyEmployees(1, 50, filters).subscribe({
      next: (response: any) => {
        this.userOptions = response.data.map((user: any) => ({ value: user.id, label: user.name }));
      },
      error: (error) => {
        this.snackbarService.error(error.message || 'Failed to get users');
      }
    });
  }

  onUserSearch(event: any): void {
    const value = event.target?.value || event;
    this.getUserOptions(value);
  }

  private loadTripForOptions(): void {
    this.subscription.add(
      this.tripPurposeService.getTripForOptions().subscribe({
        next: (options) => {
          Object.entries(options ?? {}).forEach(([value, label]) => {
            if (!label) return;
            const exists = this.tripsFor.some((option) => option.value === value);
            if (!exists) {
              this.tripsFor.push({ value, label });
            }
          });
        },
        error: () => {
          // Keep the built-in options when the enums endpoint is unavailable.
        },
      }),
    );
  }

  getFieldError(field: string): string {
    return this.fieldErrors[field] ?? '';
  }

  isFieldInvalid(field: string): boolean {
    return !!this.fieldErrors[field];
  }

  private extractApiError(error: any, fallback: string): string {
    const errors = error?.error?.errors;
    if (errors && typeof errors === 'object') {
      Object.keys(errors).forEach((key) => {
        const value = errors[key];
        const message = Array.isArray(value) ? value[0] : value;
        if (message) {
          this.fieldErrors[key] = String(message);
        }
      });
    }
    return error?.error?.message || fallback;
  }

  getAllTripPurposes(): void {
    this.tripPurposeService.getAllTripPurposes().subscribe({
      error: (error) => {
        this.snackbarService.error(
          error.message || 'Failed to get trip purposes'
        );
      },
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  changeModalView(): void {
    this.showCreateModal = !this.showCreateModal;
    if (!this.showCreateModal) {
      this.tripPurposeForm.reset();
    }
  }

  onSubmit(): void {
    if (this.tripPurposeForm.valid) {
      this.loading = true;
      const formData = this.tripPurposeForm.value;
      this.fieldErrors = {};

      let request: any = {
        trip_for: formData.trip_for,
        trip_code: formData.trip_code,
        trip_purpose_type: formData.trip_purpose_type,
        trip_purpose_description: formData.trip_purpose_description,
        trip_purpose: formData.trip_purpose_description,
        mandatory_for_all_trips: formData.mandatory_for_all_trips || false,
      };
      if (this.userRole === 'corporate_admin') {
        request = { ...request, user_id: formData.user_id };
      }

      this.subscription.add(
        this.tripPurposeService.createTripPurpose(request).subscribe({
          next: () => {
            this.snackbarService.success('Trip purpose created successfully');
            this.loading = false;
            this.changeModalView();
            this.getAllTripPurposes();
          },
          error: (error) => {
            this.snackbarService.error(
              this.extractApiError(error, 'Failed to create trip purpose')
            );
            this.loading = false;
          },
        })
      );
    }
  }
}
