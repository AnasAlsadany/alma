import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { RouterModule } from '@angular/router';
import { GroundServiceDashPipe } from '../../../../utils/ground-service-dash.pipe';

export interface VisaGroundServiceCardData {
  visaType: string;
  country: string;
  flagImagePath: string;
  startDate: string;
  endDate: string;
  isNonRefundable: boolean;
  price?: number;
}

@Component({
  selector: 'app-visa-ground-service-card',
  standalone: true,
  imports: [TranslateModule, RouterModule, GroundServiceDashPipe],
  templateUrl: './visa-ground-service-card.component.html',
  styleUrl: './visa-ground-service-card.component.css',
})
export class VisaGroundServiceCardComponent {
  title = input<string>('GROUND_SERVICE.VISA_SUMMARY');
  visaData = input.required<VisaGroundServiceCardData>();
  viewDetailsLink = input<string | null>(null);
  cancellationRequest = input<boolean>(false);
}
