import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SelectInputComponent } from '../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../shared/components/inputs/textarea-input/textarea-input.component';
import { TripPurposeService } from './trip-purpose.service';
import {
  CreateTripPurposeRequest,
  TripPurposeSelectOption,
} from './model/trip-purpose.model';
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
    TextareaInputComponent,
  ],
  templateUrl: './trip-purpose.component.html',
  styleUrl: './trip-purpose.component.css',
})
export class TripPurposeFeatureComponent implements OnInit, OnDestroy {
  private readonly fb = inject(FormBuilder);
  private readonly tripPurposeService = inject(TripPurposeService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  showCreateModal = false;
  loading = false;
  tripPurposeForm: FormGroup;
  tripsFor: TripPurposeSelectOption[] = [
    { value: 'business', label: 'Business' },
    { value: 'personal', label: 'Personal' },
    { value: 'lta', label: 'LTA' },
    { value: 'guest', label: 'Guest' },
  ];

  tripPurposeTypes: TripPurposeSelectOption[] = [
    { value: 'client_meeting', label: 'CLIENT_MEETING' },
    { value: 'sales_call', label: 'SALES_CALL' },
    { value: 'relocation_travel', label: 'RELOCATION_TRAVEL' },
    { value: 'conference', label: 'CONFERENCE' },
  ];

  private readonly subscription = new Subscription();

  constructor() {
    this.tripPurposeForm = this.fb.group({
      trip_for: ['', Validators.required],
      trip_code: ['', Validators.required],
      trip_purpose_type: [''],
      trip_purpose: ['', Validators.required],
      mandatory_for_all_trips: [false],
    });
  }

  ngOnInit(): void {
    this.loadTripForOptions();
    this.setupPurposeExclusivity();
  }

  /**
   * Predefined type and custom text are mutually exclusive: choosing a radio
   * fills and disables the textarea, typing in the textarea disables the radios.
   */
  private setupPurposeExclusivity(): void {
    const typeControl = this.tripPurposeForm.get('trip_purpose_type');
    const purposeControl = this.tripPurposeForm.get('trip_purpose');
    if (!typeControl || !purposeControl) {
      return;
    }

    this.subscription.add(
      typeControl.valueChanges.subscribe((value: string) => {
        if (value) {
          purposeControl.setValue(this.getPurposeTypeLabel(value), {
            emitEvent: false,
          });
          purposeControl.disable({ emitEvent: false });
        } else {
          purposeControl.enable({ emitEvent: false });
        }
      })
    );

    this.subscription.add(
      purposeControl.valueChanges.subscribe((value: string) => {
        const hasText = !!value?.trim();
        if (hasText && typeControl.enabled) {
          typeControl.disable({ emitEvent: false });
        } else if (!hasText && typeControl.disabled) {
          typeControl.enable({ emitEvent: false });
        }
      })
    );
  }

  private getPurposeTypeLabel(value: string): string {
    const option = this.tripPurposeTypes.find((type) => type.value === value);
    return option ? this.translate.instant(option.label) : value;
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
        trip_purpose_type: '',
        trip_purpose: '',
        mandatory_for_all_trips: false,
      });
      this.tripPurposeForm.enable({ emitEvent: false });
    }
  }

  onSubmit(): void {
    if (this.tripPurposeForm.invalid) {
      this.tripPurposeForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = this.tripPurposeForm.getRawValue();
    const request: CreateTripPurposeRequest = {
      trip_for: formData.trip_for,
      trip_code: formData.trip_code?.trim(),
      trip_purpose: formData.trip_purpose,
      mandatory_for_all_trips: !!formData.mandatory_for_all_trips,
      ...(formData.trip_purpose_type
        ? { trip_purpose_type: formData.trip_purpose_type }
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
