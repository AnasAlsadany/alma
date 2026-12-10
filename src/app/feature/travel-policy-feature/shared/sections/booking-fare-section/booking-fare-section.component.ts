import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, ToggleInputComponent } from '../../../../../shared/components/inputs';

@Component({
  selector: 'app-booking-fare-section',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, TranslateModule, SelectInputComponent, ToggleInputComponent],
  templateUrl: './booking-fare-section.component.html',
  styleUrl: './booking-fare-section.component.css'
})
export class BookingFareSectionComponent {
  @Input() sectionTitle: string = '';
  @Input() formGroup!: FormGroup;
  @Input() fields: any[] = [];
  @Input() showToggle: boolean = true;
}


