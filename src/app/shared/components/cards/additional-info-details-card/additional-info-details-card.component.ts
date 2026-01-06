import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-additional-info-details-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './additional-info-details-card.component.html',
  styleUrl: './additional-info-details-card.component.css'
})
export class AdditionalInfoDetailsCardComponent {
  @Input() additionalTRNumber?: string;
  @Input() titleKey: string = 'ADDITIONAL_INFORMATION';
  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
}
