import { Component, computed, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { GroundServiceDashPipe } from '../../../../utils/ground-service-dash.pipe';

export const CRUISE_GROUND_DEFAULT_IMAGE = 'assets/FakeImage/image-5.png';

@Component({
  selector: 'app-cruise-ground-service-card',
  standalone: true,
  imports: [TranslateModule, GroundServiceDashPipe],
  templateUrl: './cruise-ground-service-card.component.html',
  styleUrl: './cruise-ground-service-card.component.css',
})
export class CruiseGroundServiceCardComponent {
  titleKey = input<string>('GROUND_SERVICE.CRUISE_SUMMARY');
  title = input<string>('');
  shipName = input<string>('');
  location = input<string>('');
  image = input<string>('');
  readonly displayImage = computed(() => {
    const src = this.image()?.trim();
    return src || CRUISE_GROUND_DEFAULT_IMAGE;
  });
  deck = input<string>('');
  roomType = input<string>('');
  bedType = input<string>('');
  mealPlan = input<string>('');
  departure = input<string>('');
  arrival = input<string>('');
  policy = input<string>('');
  policyStatus = input<string>('');

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.src.includes(CRUISE_GROUND_DEFAULT_IMAGE)) {
      return;
    }
    img.src = CRUISE_GROUND_DEFAULT_IMAGE;
  }
}
