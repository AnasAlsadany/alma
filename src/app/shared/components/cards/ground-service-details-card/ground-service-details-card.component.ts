import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { GroundServiceDashPipe } from 'src/app/feature/bookings/ground-service/utils/ground-service-dash.pipe';

import type { PrimaryTraveller } from './ground-service-details-card.model';

@Component({
  selector: 'app-ground-service-details-card',
  standalone: true,
  imports: [CommonModule, TranslateModule, GroundServiceDashPipe],
  templateUrl: './ground-service-details-card.component.html',
  styleUrl: './ground-service-details-card.component.css',
})
export class GroundServiceDetailsCardComponent {
  @Input() title!: string;
  @Input() primaryTraveller?: PrimaryTraveller;
  @Input() items: {
    label: string;
    value: string | number | null;
  }[] = [];
}
