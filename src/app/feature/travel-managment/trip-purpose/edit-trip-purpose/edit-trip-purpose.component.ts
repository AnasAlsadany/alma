import { Component, EventEmitter, Input, Output, OnInit, OnDestroy, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TripPurposeService, UpdateTripPurposeRequest } from '../trip-purpose.service';
import { Subscription } from 'rxjs';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-edit-trip-purpose',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, SelectInputComponent, InputTextComponent, TextareaInputComponent, CustomBtnComponent],
  templateUrl: './edit-trip-purpose.component.html',
  styleUrls: ['./edit-trip-purpose.component.css']
})
export class EditTripPurposeComponent implements OnInit, OnDestroy, OnChanges {
  @Input() isVisible = false;
  @Input() initialData: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  tripPurposeForm: FormGroup;
  loading = false;
  private subscription = new Subscription();

  tripsFor = [
    { value: 'business', label: 'BUSINESS' },
    { value: 'personal', label: 'PERSONAL' },
    { value: 'lta', label: 'LTA' },
    { value: 'guest', label: 'GUEST' }
  ];

  constructor(
    private fb: FormBuilder,
    private tripPurposeService: TripPurposeService
  ) {
    this.tripPurposeForm = this.fb.group({
      trip_for: ['', [Validators.required]],
      trip_code: ['', [Validators.required]],
      trip_purpose_type: ['', [Validators.required]],
      trip_purpose_description: ['', [Validators.required]],
      mandatory_for_all_trips: [false],
      is_active: [true]
    });
  }

  ngOnInit(): void {
    if (this.initialData) {
      this.populateForm();
    }
    this.loadTripForOptions();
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

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['initialData'] && changes['initialData'].currentValue) {
      this.populateForm();
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  private populateForm(): void {
    if (this.initialData) {
      this.tripPurposeForm.patchValue({
        trip_for: this.initialData.trip_for,
        trip_code: this.initialData.trip_code,
        trip_purpose_type: this.initialData.trip_purpose_type,
        trip_purpose_description:
          this.initialData.trip_purpose ??
          this.initialData.trip_purpose_description,
        mandatory_for_all_trips: this.initialData.mandatory_for_all_trips,
        is_active: this.initialData.is_active
      });

      this.tripPurposeForm.markAsTouched();
    }
  }

  onClose(): void {
    this.tripPurposeForm.reset();
    this.close.emit();
  }

  onSubmit(): void {
    if (this.tripPurposeForm.valid && this.initialData) {
      this.loading = true;
      const formData: UpdateTripPurposeRequest = {
        ...this.tripPurposeForm.value,
        trip_purpose: this.tripPurposeForm.value.trip_purpose_description,
      };

      this.subscription.add(
        this.tripPurposeService.updateTripPurpose(this.initialData.id, formData).subscribe({
          next: (response) => {
            this.save.emit(response);
            this.onClose();
            this.loading = false;
          },
          error: (error) => {
            console.error('Error updating trip purpose:', error);
            this.loading = false;
          }
        })
      );
    }
  }
}
