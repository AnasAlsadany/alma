import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { RadioInputComponent, RadioOption } from 'src/app/shared/components/inputs/radio-input/radio-input.component';
import { TextareaInputComponent } from 'src/app/shared/components/inputs/textarea-input/textarea-input.component';
import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-out-of-police-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    RadioInputComponent,
    TextareaInputComponent,
    CustomBtnComponent
  ],
  templateUrl: './out-of-police-dialog.component.html',
  styleUrl: './out-of-police-dialog.component.css'
})
export class OutOfPoliceDialogComponent implements OnInit {
  @Output() continue = new EventEmitter<{ reason: string; otherReason?: string }>();
  @Output() close = new EventEmitter<void>();

  reasonForm!: FormGroup;

  reasonOptions: RadioOption[] = [
    { value: 'better-timing', label: 'Better timing' },
    { value: 'basic-amenities', label: 'Basic amenities are missing' },
    { value: 'equally-preferred', label: 'Found an Equally preferred option' },
    { value: 'personal-preference', label: 'Personal Preference' },
    { value: 'better-boarding', label: 'Better Boarding point' },
    { value: 'other', label: 'Other Reason' }
  ];

  constructor(private fb: FormBuilder) {}

  ngOnInit(): void {
    this.initForm();
    this.watchReasonChanges();
  }

  private initForm(): void {
    this.reasonForm = this.fb.group({
      reason: ['other', Validators.required],
      otherReason: ['']
    });
  }

  private watchReasonChanges(): void {
    this.reasonForm.get('reason')?.valueChanges.subscribe(value => {
      const otherReasonControl = this.reasonForm.get('otherReason');
      if (value === 'other') {
        otherReasonControl?.setValidators([Validators.required]);
      } else {
        otherReasonControl?.clearValidators();
      }
      otherReasonControl?.updateValueAndValidity();
    });
  }

  onContinue(): void {
    if (this.reasonForm.valid) {
      const formValue = this.reasonForm.value;
      this.continue.emit({
        reason: formValue.reason,
        otherReason: formValue.reason === 'other' ? formValue.otherReason : undefined
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.reasonForm.controls).forEach(key => {
        this.reasonForm.get(key)?.markAsTouched();
      });
    }
  }

  onClose(): void {
    this.close.emit();
  }
}
