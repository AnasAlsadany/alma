import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-company-details-card',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './company-details-card.component.html',
  styleUrl: './company-details-card.component.css'
})
export class CompanyDetailsCardComponent {
  @Input() billingEntity?: string;
  @Input() costCenter?: string;
  @Input() reasonForTravel?: string;
  @Input() billToClient?: boolean;
  @Input() travelRemark?: string;
  @Input() titleKey: string = 'COMPANY_BILLING_DETAILS';
  @Input() cardClass: string = 'section-card';
  @Input() headerClass: string = 'section-header';
}
