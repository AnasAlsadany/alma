import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReviewItemComponent } from './review-item/review-item.component';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-reviews-section',
  standalone: true,
  imports: [CommonModule, ReviewItemComponent, TranslateModule],
  templateUrl: './hotel-reviews-section.component.html',
  styleUrl: './hotel-reviews-section.component.css'
})
export class HotelReviewsSectionComponent {
  reviewsData = input.required<any>();
}

