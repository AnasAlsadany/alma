import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-similar-hotel-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './similar-hotel-card.component.html',
  styleUrl: './similar-hotel-card.component.css'
})
export class SimilarHotelCardComponent {
  hotel = input.required<any>();
}

