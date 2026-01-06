import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { InputTextComponent } from 'src/app/shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent, SelectOption } from 'src/app/shared/components/inputs/select-input/select-input.component';
import { PhoneInputComponent } from 'src/app/shared/components/inputs/phone-input/phone-input.component';

@Component({
  selector: 'app-cab-driver-details',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    InputTextComponent,
    SelectInputComponent,
    PhoneInputComponent
  ],
  templateUrl: './cab-driver-details.component.html',
  styleUrl: './cab-driver-details.component.css'
})
export class CabDriverDetailsComponent implements OnInit {
  private fb = inject(FormBuilder);
  private _translate = inject(TranslateService);
  driverForm!: FormGroup;

  get titleOptions(): SelectOption[] {
    return [
      { value: 'mr', label: this._translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MR') },
      { value: 'mrs', label: this._translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MRS') },
      { value: 'ms', label: this._translate.instant('HOTEL_BOOKING.TRAVELER_FORM.MS') },
      { value: 'dr', label: this._translate.instant('HOTEL_BOOKING.TRAVELER_FORM.DR') }
    ];
  }

  get licenseIssuedByOptions(): SelectOption[] {
    return [
      { value: 'riyadh', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.RIYADH') },
      { value: 'jeddah', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.JEDDAH') },
      { value: 'dammam', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.DAMMAM') },
      { value: 'makkah', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.MAKKAH') },
      { value: 'medina', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.MEDINA') },
      { value: 'khobar', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.KHOBAR') },
      { value: 'taif', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.TAIF') },
      { value: 'abha', label: this._translate.instant('CAB_BOOKING.LOCATIONS_LIST.ABHA') }
    ];
  }

  constructor() {}

  ngOnInit(): void {
    this.initForm();
  }

  private initForm(): void {
    this.driverForm = this.fb.group({
      firstName: ['Ahmed', Validators.required],
      middleName: ['Abdullah', Validators.required],
      lastName: ['Raisi', Validators.required],
      workEmail: ['', [Validators.required, Validators.email]],
      mobileNumber: ['+966 050-872-3461', Validators.required],
      licenseIssuedBy: ['riyadh', Validators.required],
      title: ['mr', Validators.required]
    });
  }

  getFormData(): any {
    return this.driverForm.value;
  }
}
