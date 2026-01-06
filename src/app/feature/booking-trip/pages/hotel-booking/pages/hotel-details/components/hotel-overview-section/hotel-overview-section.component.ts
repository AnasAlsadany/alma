import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-hotel-overview-section',
  standalone: true,
  imports: [CommonModule,TranslateModule],
  templateUrl: './hotel-overview-section.component.html',
  styleUrl: './hotel-overview-section.component.css'
})
export class HotelOverviewSectionComponent {
  description = input.required<string>();
  stats = input.required<any[]>();
}

