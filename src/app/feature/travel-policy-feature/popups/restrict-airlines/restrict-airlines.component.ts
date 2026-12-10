import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { TextareaInputComponent } from 'shared/components/inputs/textarea-input/textarea-input.component';
import { SelectInputComponent, SelectOption } from 'shared/components/inputs';

@Component({
  selector: 'app-restrict-airlines',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
    TextareaInputComponent
  ],
  templateUrl: './restrict-airlines.component.html',
  styleUrl: './restrict-airlines.component.css'
})
export class RestrictAirlinesComponent implements OnInit, OnChanges {
  @Input() open: boolean = false;
  @Input() editingItem: any = null;
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<any>();

  private fb = inject(FormBuilder);

  restrictForm!: FormGroup;

  airlineOptions: SelectOption[] = [
    { value: 'air-india', label: 'Air India' },
    { value: 'air-china', label: 'Air China' },
    { value: 'emirates', label: 'Emirates' },
    { value: 'qatar', label: 'Qatar Airways' },
    { value: 'etihad', label: 'Etihad Airways' },
    { value: 'lufthansa', label: 'Lufthansa' },
    { value: 'british-airways', label: 'British Airways' },
    { value: 'air-france', label: 'Air France' },
    { value: 'klm', label: 'KLM' },
    { value: 'turkish', label: 'Turkish Airlines' },
    { value: 'singapore', label: 'Singapore Airlines' },
    { value: 'cathay', label: 'Cathay Pacific' },
    { value: 'japan', label: 'Japan Airlines' },
    { value: 'ana', label: 'ANA' },
    { value: 'korean', label: 'Korean Air' },
    { value: 'thai', label: 'Thai Airways' },
    { value: 'malaysia', label: 'Malaysia Airlines' },
    { value: 'qantas', label: 'Qantas' },
    { value: 'virgin', label: 'Virgin Atlantic' },
    { value: 'delta', label: 'Delta Air Lines' },
    { value: 'united', label: 'United Airlines' },
    { value: 'american', label: 'American Airlines' },
    { value: 'southwest', label: 'Southwest Airlines' },
    { value: 'jetblue', label: 'JetBlue' },
    { value: 'alaska', label: 'Alaska Airlines' }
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
    }
  }

  createForm(): void {
    this.restrictForm = this.fb.group({
      airlines: [[], Validators.required],
      reason: ['']
    });
  }

  loadEditingData(): void {
    if (this.editingItem) {
      // For editing, load all existing airlines
      // This will be handled by the parent component passing all airline names
      const airlineValues: (string | number)[] = [];
      // If editingItem has a comma-separated list of names, parse them
      if (this.editingItem.name && this.editingItem.name.includes(',')) {
        const names = this.editingItem.name.split(',').map((n: string) => n.trim());
        names.forEach((name: string) => {
          const airlineOption = this.airlineOptions.find(opt => opt.label === name);
          if (airlineOption) {
            airlineValues.push(airlineOption.value);
          }
        });
      } else if (this.editingItem.name) {
        const airlineOption = this.airlineOptions.find(opt => opt.label === this.editingItem.name);
        if (airlineOption) {
          airlineValues.push(airlineOption.value);
        }
      }
      this.restrictForm.patchValue({
        airlines: airlineValues,
        reason: this.editingItem.reason || ''
      });
    }
  }

  onClose(): void {
    this.restrictForm.reset();
    this.close.emit();
  }

  onBackdropClick(): void {
    this.onClose();
  }

  onSubmit(): void {
    if (this.restrictForm.valid) {
      this.save.emit(this.restrictForm.value);
      this.onClose();
    } else {
      this.restrictForm.markAllAsTouched();
    }
  }
}
