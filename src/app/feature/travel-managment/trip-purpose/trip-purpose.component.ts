import { Component, OnDestroy, OnInit, inject } from '@angular/core';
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
import { TripPurposeService } from './trip-purpose.service';
import { TripPurposeSelectOption } from './model/trip-purpose.model';
import { Subscription } from 'rxjs';
import { SnackbarService } from '../../../shared/components/snackbar';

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
  ],
  templateUrl: './trip-purpose.component.html',
  styleUrl: './trip-purpose.component.css',
})
export class TripPurposeFeatureComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly tripPurposeService = inject(TripPurposeService);
  private readonly snackbarService = inject(SnackbarService);

  showCreateModal = false;
  loading = false;
  tripPurposeForm: FormGroup;
  tripsFor: TripPurposeSelectOption[] = [
    { value: 'business', label: 'Business' },
    { value: 'personal', label: 'Personal' },
    { value: 'lta', label: 'LTA' },
    { value: 'guest', label: 'Guest' },
  ];

  private readonly subscription = new Subscription();

  constructor() {
    this.tripPurposeForm = this.fb.group({
      trip_for: ['', Validators.required],
      trip_code: [''],
      trip_purpose: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadTripForOptions();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private loadTripForOptions(): void {
    this.subscription.add(
      this.tripPurposeService.getEnumOptions().subscribe({
        next: (enums) => {
          const options = this.tripPurposeService.mapEnumOptions(
            enums.trip_for_options
          );
          if (options.length) {
            this.tripsFor = options;
          }
        },
        error: () => {
          // Keep hardcoded fallback options
        },
      })
    );
  }

  changeModalView(): void {
    this.showCreateModal = !this.showCreateModal;
    if (!this.showCreateModal) {
      this.tripPurposeForm.reset({
        trip_for: '',
        trip_code: '',
        trip_purpose: '',
      });
    }
  }

  onSubmit(): void {
    if (this.tripPurposeForm.invalid) {
      this.tripPurposeForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = this.tripPurposeForm.value;
    const request = {
      trip_for: formData.trip_for,
      trip_purpose: formData.trip_purpose,
      ...(formData.trip_code?.trim()
        ? { trip_code: formData.trip_code.trim() }
        : {}),
    };

    this.subscription.add(
      this.tripPurposeService.createTripPurpose(request).subscribe({
        next: (response) => {
          this.snackbarService.success(
            response.message || 'Trip purpose created successfully'
          );
          this.loading = false;
          this.changeModalView();
        },
        error: (error) => {
          this.snackbarService.error(
            error.error?.message || error.message || 'Failed to create trip purpose'
          );
          this.loading = false;
        },
      })
    );
  }
}
