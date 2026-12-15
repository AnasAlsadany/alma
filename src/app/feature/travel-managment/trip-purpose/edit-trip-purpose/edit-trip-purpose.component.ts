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
import { TranslateModule } from '@ngx-translate/core';
import { TripPurposeService } from '../trip-purpose.service';
import {
  TripPurpose,
  TripPurposeSelectOption,
  UpdateTripPurposeRequest,
} from '../model/trip-purpose.model';
import { Subscription } from 'rxjs';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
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
    CustomBtnComponent,
  ],
  templateUrl: './edit-trip-purpose.component.html',
  styleUrls: ['./edit-trip-purpose.component.css'],
})
export class EditTripPurposeComponent implements OnDestroy, OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly tripPurposeService = inject(TripPurposeService);
  private readonly snackbarService = inject(SnackbarService);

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

  private readonly subscription = new Subscription();
  private enumsLoaded = false;

  constructor() {
    this.tripPurposeForm = this.fb.group({
      trip_for: ['', Validators.required],
      trip_code: [''],
      trip_purpose: ['', Validators.required],
    });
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

    this.tripPurposeForm.patchValue({
      trip_for: this.initialData.trip_for,
      trip_code: this.initialData.trip_code ?? '',
      trip_purpose: purpose,
    });
  }

  onClose(): void {
    this.tripPurposeForm.reset({
      trip_for: '',
      trip_code: '',
      trip_purpose: '',
    });
    this.close.emit();
  }

  onSubmit(): void {
    if (this.tripPurposeForm.invalid || !this.initialData?.id) {
      this.tripPurposeForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formData = this.tripPurposeForm.value;
    const payload: UpdateTripPurposeRequest = {
      trip_for: formData.trip_for,
      trip_purpose: formData.trip_purpose,
      trip_code: formData.trip_code?.trim() || undefined,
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
