import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { GroundServiceDashPipe } from '../../../../utils/ground-service-dash.pipe';

@Component({
  selector: 'app-hotel-ground-service-card',
  standalone: true,
  imports: [TranslateModule, GroundServiceDashPipe],
  templateUrl: './hotel-ground-service-card.component.html',
  styleUrl: './hotel-ground-service-card.component.css',
})
export class HotelGroundServiceCardComponent {
  @Input() titleKey = 'HOTEL_SUMMARY';
  @Input() name = '';
  @Input() location = '';
  @Input() image = '';
  @Input() bedType = '';
  @Input() mealPlan = '';
  @Input() checkIn = '';
  @Input() checkOut = '';
  @Input() policy = '';
  @Input() inPolicy = true;

  @Input() set policyStatus(value: string) {
    if (value == null || value === '') {
      return;
    }
    const normalized = value.trim().toLowerCase();
    this.inPolicy =
      normalized.includes('in policy') && !normalized.includes('not');
  }
}
