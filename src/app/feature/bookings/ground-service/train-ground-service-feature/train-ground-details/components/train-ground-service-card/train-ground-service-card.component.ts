import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { GroundServiceDashPipe } from '../../../../utils/ground-service-dash.pipe';

@Component({
  selector: 'app-train-ground-service-card',
  standalone: true,
  imports: [TranslateModule, GroundServiceDashPipe],
  templateUrl: './train-ground-service-card.component.html',
  styleUrl: './train-ground-service-card.component.css',
})
export class TrainGroundServiceCardComponent {
  readonly titleKey = input<string>('GROUND_SERVICE.TRAIN_SUMMARY');
  readonly from = input<string>('');
  readonly to = input<string>('');
  readonly trainNumber = input<string>('');
  readonly currency = input<string>('SAR');
  readonly travelClass = input<string>('');
  readonly cabinBagIncluded = input<boolean>(true);
  readonly checkInBaggageIncluded = input<boolean>(false);
  readonly lastTicketDateUtc = input<string>('');
  readonly refundable = input<boolean>(false);
  readonly inPolicy = input<boolean>(true);
}
