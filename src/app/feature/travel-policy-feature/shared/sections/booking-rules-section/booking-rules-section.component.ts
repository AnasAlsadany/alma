import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ToggleInputComponent, InputTextComponent, SelectInputComponent } from '../../../../../shared/components/inputs';

@Component({
  selector: 'app-booking-rules-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, ToggleInputComponent, InputTextComponent, SelectInputComponent],
  templateUrl: './booking-rules-section.component.html',
  styleUrl: './booking-rules-section.component.css'
})
export class BookingRulesSectionComponent {
  @Input() formGroup!: FormGroup;
  @Input() fields: BookingRuleField[] = [];
}

export interface BookingRuleField {
  key: string;
  label: string;
  description: string;
  placeholder: string;
  inputType?: 'text' | 'number' | 'select';
  options?: { label: string; value: any }[];
}
