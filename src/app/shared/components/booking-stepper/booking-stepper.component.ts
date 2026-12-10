import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BookingStep {
  number: number;
  label: string;
}

@Component({
  selector: 'app-booking-stepper',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './booking-stepper.component.html',
  styleUrl: './booking-stepper.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BookingStepperComponent {
  steps = input.required<BookingStep[]>();
  currentStep = input.required<number>();
}
