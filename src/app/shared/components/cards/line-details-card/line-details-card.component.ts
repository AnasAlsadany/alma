import { Component, Input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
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

  /** Emits when the edit icon is clicked (only when editable is true) */
  readonly editClick = output<void>();
}
