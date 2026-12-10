import {
  Component,
  EventEmitter,
  Input,
  Output,
  OnChanges,
  SimpleChanges,
  OnInit,
  OnDestroy,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import {
  SelectInputComponent,
  SelectOption,
} from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { TextareaInputComponent } from '../../../../../../shared/components/inputs/textarea-input/textarea-input.component';
import { GlobalService } from '../../../../../../core/services/global.service';
import { getCountryLabel } from '../../../../../../core/utils/country-label.util';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-corporate-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    SelectInputComponent,
    InputTextComponent,
    TextareaInputComponent,
    ReactiveFormsModule,
  ],
  templateUrl: './corporate-details.component.html',
  styleUrls: [
    '../../add-client.component.css',
    './corporate-details.component.css',
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorporateDetailsComponent implements OnChanges, OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @Input() form!: FormGroup;
  @Input() submitted: boolean = false;

  branches = signal<FormGroup[]>([]);
  countryOptions = signal<SelectOption[]>([]);

  constructor(
    private fb: FormBuilder,
    private globalService: GlobalService,
    private cdr: ChangeDetectorRef ,
    private translate: TranslateService
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    // Ensure form is properly initialized
    if (changes['form'] && !this.form) {
      // Form validation handled by parent component
    }
  }

  ngOnInit(): void {
    this.loadCountries();

    this.translate.onLangChange
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadCountries();
      });
  }

  private loadCountries(): void {
    this.globalService
      .getCountries()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: any) => {
          let countriesData = [];
          if (data && data.data) {
            countriesData = data.data;
          } else if (Array.isArray(data)) {
            countriesData = data;
          }

          this.countryOptions.set(
            countriesData.map((country: any) => ({
              value: country.id,
              label: getCountryLabel(country, this.translate),
            }))
          );
          this.cdr.markForCheck();
        },
        error: () => {
          this.countryOptions.set([]);
          this.cdr.markForCheck();
        },
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  currencyOptions: SelectOption[] = [{ value: '1', label: 'SAR' }];

  get languageOptions(): SelectOption[] {
    return [
      { value: 'en', label: this.translate.instant('ENGLISH') },
      { value: 'ar', label: this.translate.instant('ARABIC') },
      { value: 'fr', label: this.translate.instant('FRENCH') },
      { value: 'es', label: this.translate.instant('SPANISH') },
    ];
  }

  timeZoneOptions: SelectOption[] = [
    { value: 1, label: 'UTC+0 (GMT)' },
    { value: 2, label: 'UTC+1 (CET)' },
    { value: 3, label: 'UTC+2 (EET)' },
    { value: 4, label: 'UTC+3 (AST)' },
    { value: 5, label: 'UTC+4 (GST)' },
    { value: 6, label: 'UTC+5 (PKT)' },
  ];

  onAddBranch() {
    const branchForm = this.fb.group({
      name: [''],
      email: [''],
      building_number: [''],
      street_name: [''],
      district: [''],
      city_name: [''],
      postal_code: [''],
      unit_number: [''],
      country_id: [''],
      currency_id: [''],
      corporateRemark: [''],
      reg_code: [''],
    });

    this.branches.update(branches => [...branches, branchForm]);
    this.cdr.markForCheck();
  }

  removeBranch(index: number) {
    this.branches.update(branches => branches.filter((_, i) => i !== index));
    this.cdr.markForCheck();
  }

  trackByBranch(index: number, branch: FormGroup): any {
    return index;
  }

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(
      field &&
      field.invalid &&
      (field.dirty || field.touched || this.submitted)
    );
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (
      field &&
      field.errors &&
      (field.dirty || field.touched || this.submitted)
    ) {
      if (field.errors['required']) {
        return this.translate.instant('FIELD_REQUIRED');
      }
      if (field.errors['email']) {
        return this.translate.instant('INVALID_EMAIL');
      }
      if (field.errors['min']) {
        return this.translate.instant('MIN_VALUE_ERROR');
      }
      if (field.errors['minlength']) {
        return this.translate.instant('MIN_LENGTH_ERROR');
      }
      if (field.errors['maxlength']) {
        return this.translate.instant('MAX_LENGTH_ERROR');
      }
      if (field.errors['pattern']) {
        return this.translate.instant('INVALID_FORMAT');
      }
    }
    return '';
  }
}
