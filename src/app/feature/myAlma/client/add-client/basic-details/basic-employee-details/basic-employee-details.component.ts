import { GlobalService } from './../../../../../../core/services/global.service';
import { Component, Input, OnChanges, SimpleChanges, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal } from '@angular/core';
import { SelectInputComponent, SelectOption } from '../../../../../../shared/components/inputs/select-input/select-input.component';
import { InputTextComponent } from '../../../../../../shared/components/inputs/input-text/input-text.component';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-basic-employee-details',
  standalone: true,
  imports: [
    CommonModule,
    TranslateModule,
    ReactiveFormsModule,
    SelectInputComponent,
    InputTextComponent,
  ],
  templateUrl: './basic-employee-details.component.html',
  styleUrls: ['../../add-client.component.css', './basic-employee-details.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BasicEmployeeDetailsComponent implements OnChanges, OnDestroy {
  private destroy$ = new Subject<void>();

  @Input() form!: FormGroup;
  @Input() submitted: boolean = false;

  constructor(
    private GlobalService: GlobalService,
    private cdr: ChangeDetectorRef ,
    private translate: TranslateService
  ) {}

  titleOptions = signal<SelectOption[]>([]);
  // Separate options for title and country code


  countryCodeOptions: SelectOption[] = [
    { value: '+966', label: '🇸🇦 +966' },
    { value: '+971', label: '🇦🇪 +971' },
    { value: '+965', label: '🇰🇼 +965' },
    { value: '+973', label: '🇧🇭 +973' },
    { value: '+974', label: '🇶🇦 +974' },
    { value: '+968', label: '🇴🇲 +968' }
  ];

  ngOnChanges(changes: SimpleChanges): void {
    // Ensure form is properly initialized
    if (changes['form'] && !this.form) {
      // Form validation handled by parent component
    }

    // Load titles only once when component initializes
    if (changes['form'] && this.form && this.titleOptions().length === 0) {
      this.GlobalService.getTitle()
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (titles: any) => {
            // Handle different possible response structures
            let titlesData = [];
            if (titles && titles.data) {
              titlesData = titles.data;
            } else if (Array.isArray(titles)) {
              titlesData = titles;
            }

            this.titleOptions.set(titlesData.map((title: any) => ({
              value: title.id,
              label: title.name,
            })));
            this.cdr.markForCheck();
          },
          error: (error) => {
            this.titleOptions.set([]);
            this.cdr.markForCheck();
          }
        });
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Helper methods for form validation
  isFieldInvalid(fieldName: string): boolean {
    if (!this.form) return false;
    const field = this.form.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched || this.submitted));
  }

  getFieldError(fieldName: string): string {
    if (!this.form) return '';
    const field = this.form.get(fieldName);
    if (field && field.errors && (field.dirty || field.touched || this.submitted)) {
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
      if (field.errors['saudiPhoneInvalid']) {
        return this.translate.instant('SAUDI_PHONE_NUMBER_MUST_BE_9_DIGITS_STARTING_WITH_5');
      }
      if (field.errors['phoneInvalid']) {
        return this.translate.instant('INVALID_PHONE_NUMBER_FORMAT');
      }
    }
    return '';
  }
}
