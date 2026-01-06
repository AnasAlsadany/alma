import { Component, input, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SimilarHotelCardComponent } from '../similar-hotel-card/similar-hotel-card.component';

@Component({
  selector: 'app-hotel-similar-properties',
  standalone: true,
  imports: [CommonModule, SimilarHotelCardComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './hotel-similar-properties.component.html',
  styleUrl: './hotel-similar-properties.component.css'
})
export class HotelSimilarPropertiesComponent {
  properties = input.required<any[]>();
}

