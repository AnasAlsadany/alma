import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-line-details-card',
  imports: [CommonModule, TranslateModule],
  templateUrl: './line-details-card.component.html',
  styleUrl: './line-details-card.component.css',
})
export class LineDetailsCardComponent {
  @Input() titleKey: string = 'LINE_DETAILS';
  @Input() lineDetails: any = null;
  @Input() editable: boolean = false;
}
