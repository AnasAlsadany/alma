import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from 'shared/components/inputs/select-input/select-input.component';
import { TextareaInputComponent } from 'shared/components/inputs';

@Component({
  selector: 'app-restrict-countries',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    TextareaInputComponent
  ],
  templateUrl: './restrict-countries.component.html',
  styleUrl: './restrict-countries.component.css'
})
export class RestrictCountriesComponent implements OnInit, OnChanges {
  @Input() open: boolean = false;
  @Input() editingItem: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private fb = inject(FormBuilder);

  restrictForm!: FormGroup;
  restrictionType: 'only_within' | 'block_all' = 'block_all';

  countryOptions: SelectOption[] = [
    { value: 'US', label: 'United States' },
    { value: 'UK', label: 'United Kingdom' },
    { value: 'CA', label: 'Canada' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'IT', label: 'Italy' },
    { value: 'ES', label: 'Spain' },
    { value: 'NL', label: 'Netherlands' },
    { value: 'BE', label: 'Belgium' },
    { value: 'CH', label: 'Switzerland' },
    { value: 'AT', label: 'Austria' },
    { value: 'SE', label: 'Sweden' },
    { value: 'NO', label: 'Norway' },
    { value: 'DK', label: 'Denmark' },
    { value: 'FI', label: 'Finland' },
    { value: 'PL', label: 'Poland' },
    { value: 'CZ', label: 'Czech Republic' },
    { value: 'GR', label: 'Greece' },
    { value: 'PT', label: 'Portugal' },
    { value: 'IE', label: 'Ireland' },
    { value: 'JP', label: 'Japan' },
    { value: 'CN', label: 'China' },
    { value: 'IN', label: 'India' },
    { value: 'BR', label: 'Brazil' },
    { value: 'MX', label: 'Mexico' },
    { value: 'AR', label: 'Argentina' },
    { value: 'ZA', label: 'South Africa' },
    { value: 'AE', label: 'United Arab Emirates' },
    { value: 'SA', label: 'Saudi Arabia' }
  ];

  ngOnInit(): void {
    this.createForm();
    if (this.editingItem) {
      this.loadEditingData();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open'] && this.open && this.editingItem) {
      this.loadEditingData();
    } else if (changes['open'] && this.open && !this.editingItem) {
      this.restrictForm.reset();
      this.restrictionType = 'block_all';
    }
  }

  createForm(): void {
    this.restrictForm = this.fb.group({
      countries: [[], Validators.required],
      reason: ['']
    });
  }

  loadEditingData(): void {
    if (this.editingItem) {
      // Parse comma-separated country names or single name
      const countryValues: (string | number)[] = [];
      if (this.editingItem.name && this.editingItem.name.includes(',')) {
        const names = this.editingItem.name.split(',').map((n: string) => n.trim());
        names.forEach((name: string) => {
          const countryOption = this.countryOptions.find(opt => opt.label === name);
          if (countryOption) {
            countryValues.push(countryOption.value);
          }
        });
      } else if (this.editingItem.name) {
        const countryOption = this.countryOptions.find(opt => opt.label === this.editingItem.name);
        if (countryOption) {
          countryValues.push(countryOption.value);
        }
      }
      this.restrictForm.patchValue({
        countries: countryValues,
        reason: this.editingItem.reason || ''
      });
      this.restrictionType = this.editingItem.restrictionType || 'block_all';
    }
  }

  onClose(): void {
    this.restrictForm.reset();
    this.restrictionType = 'block_all';
    this.close.emit();
  }

  onBackdropClick(): void {
    this.onClose();
  }

  onRestrictionTypeChange(type: 'only_within' | 'block_all'): void {
    this.restrictionType = type;
  }

  onSubmit(): void {
    if (this.restrictForm.valid) {
      const formData = {
        ...this.restrictForm.value,
        restrictionType: this.restrictionType
      };
      this.save.emit(formData);
      this.onClose();
    } else {
      this.restrictForm.markAllAsTouched();
    }
  }
}
