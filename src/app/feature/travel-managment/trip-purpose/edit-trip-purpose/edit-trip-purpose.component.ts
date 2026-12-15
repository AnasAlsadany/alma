import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnDestroy,
  OnChanges,
  SimpleChanges,
  inject,
} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { TripPurposeService } from '../trip-purpose.service';
import {
  TripPurpose,
  TripPurposeSelectOption,
  UpdateTripPurposeRequest,
} from '../model/trip-purpose.model';
import { Subscription } from 'rxjs';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { SnackbarService } from '../../../../shared/components/snackbar';

@Component({
  selector: 'app-edit-trip-purpose',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
    CustomBtnComponent,
  ],
  templateUrl: './edit-trip-purpose.component.html',
  styleUrls: ['./edit-trip-purpose.component.css'],
})
export class EditTripPurposeComponent implements OnDestroy, OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly tripPurposeService = inject(TripPurposeService);
  private readonly snackbarService = inject(SnackbarService);
  private readonly translate = inject(TranslateService);

  @Input() isVisible = false;
  @Input() initialData: TripPurpose | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<TripPurpose>();

  tripPurposeForm: FormGroup;
  loading = false;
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
  private enumsLoaded = false;

  constructor() {
    this.tripPurposeForm = this.fb.group({
      trip_for: ['', Validators.required],
      trip_code: ['', Validators.required],
      trip_purpose_type: [''],
      trip_purpose: ['', Validators.required],
      mandatory_for_all_trips: [false],
    });
    this.setupPurposeExclusivity();
  }

  /**
   * Predefined type and custom text are mutually exclusive, same rule as the
   * add dialog: a radio fills and locks the text, typing locks the radios.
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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isVisible']?.currentValue && !this.enumsLoaded) {
      this.loadTripForOptions();
    }
    if (changes['initialData'] && this.initialData) {
      this.populateForm();
    }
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
          this.enumsLoaded = true;
        },
        error: () => {
          this.enumsLoaded = true;
        },
      })
    );
  }

  private populateForm(): void {
    if (!this.initialData) {
      return;
    }

    const purpose =
      this.initialData.trip_purpose ||
      this.initialData.trip_purpose_description ||
      '';

    this.tripPurposeForm.patchValue(
      {
        trip_for: this.initialData.trip_for,
        trip_code: this.initialData.trip_code ?? '',
        trip_purpose_type: this.initialData.trip_purpose_type ?? '',
        trip_purpose: purpose,
        mandatory_for_all_trips: !!this.initialData.mandatory_for_all_trips,
      },
      { emitEvent: false }
    );

    this.applyPurposeMode();
  }

  private applyPurposeMode(): void {
    const typeControl = this.tripPurposeForm.get('trip_purpose_type');
    const purposeControl = this.tripPurposeForm.get('trip_purpose');
    if (!typeControl || !purposeControl) {
      return;
    }

    const type = typeControl.value;
    if (type) {
      typeControl.enable({ emitEvent: false });
      purposeControl.setValue(this.getPurposeTypeLabel(type), {
        emitEvent: false,
      });
      purposeControl.disable({ emitEvent: false });
      return;
    }

    purposeControl.enable({ emitEvent: false });
    if (purposeControl.value?.trim()) {
      typeControl.disable({ emitEvent: false });
    } else {
      typeControl.enable({ emitEvent: false });
    }
  }

  onClose(): void {
    this.tripPurposeForm.reset({
      trip_for: '',
      trip_code: '',
      trip_purpose_type: '',
      trip_purpose: '',
      mandatory_for_all_trips: false,
    });
    this.tripPurposeForm.enable({ emitEvent: false });
    this.close.emit();
  }

  onSubmit(): void {
    if (this.tripPurposeForm.invalid || !this.initialData?.id) {
      this.tripPurposeForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = this.tripPurposeForm.getRawValue();
    const payload: UpdateTripPurposeRequest = {
      trip_for: formData.trip_for,
      trip_purpose: formData.trip_purpose,
      trip_code: formData.trip_code?.trim() || undefined,
      mandatory_for_all_trips: !!formData.mandatory_for_all_trips,
      ...(formData.trip_purpose_type
        ? { trip_purpose_type: formData.trip_purpose_type }
        : {}),
    };

    this.subscription.add(
      this.tripPurposeService
        .updateTripPurpose(this.initialData.id, payload)
        .subscribe({
          next: (response) => {
            this.snackbarService.success(
              response.message || 'Trip purpose updated successfully'
            );
            this.save.emit(response.data);
            this.loading = false;
            this.onClose();
          },
          error: (error) => {
            this.snackbarService.error(
              error.error?.message ||
                error.message ||
                'Failed to update trip purpose'
            );
            this.loading = false;
          },
        })
    );
  }
}
