import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { GroundServiceDashPipe } from '../../../../utils/ground-service-dash.pipe';

@Component({
  selector: 'app-excursion-ground-service-card',
  standalone: true,
  imports: [TranslateModule, GroundServiceDashPipe],
  templateUrl: './excursion-ground-service-card.component.html',
  styleUrl: './excursion-ground-service-card.component.css',
})
export class ExcursionGroundServiceCardComponent {
  @Input() titleKey = 'GROUND_SERVICE.EXCURSION_SUMMARY';
  @Input() excursionName = '';
  @Input() excursionType = '';
  @Input() location = '';
  @Input() image = '';
  @Input() startDate = '';
  @Input() duration = '';
  @Input() policy = '';
  @Input() policyStatus = '';
}
