import { Component, input, output } from '@angular/core';
import { UpperCasePipe } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

import { CustomBtnComponent } from 'src/app/shared/components/button/custom-btn/custom-btn.component';
import type { TripCardActions, TripCardModel } from './trips-card.model';

@Component({
  selector: 'app-trips-card',
  standalone: true,
  imports: [TranslateModule, UpperCasePipe, CustomBtnComponent],
  templateUrl: './trips-card.component.html',
  styleUrl: './trips-card.component.css',
})
export class TripsCardComponent {
  readonly trip = input.required<TripCardModel>();
  readonly actions = input<TripCardActions | undefined>();
  readonly downloadLabel = input<string | undefined>();

  readonly cardClick = output<TripCardModel>();
  readonly cancelClick = output<TripCardModel>();
  readonly changeClick = output<TripCardModel>();
  readonly downloadClick = output<TripCardModel>();

  onCardClick(t: TripCardModel): void {
    this.cardClick.emit(t);
  }

  onCancel(t: TripCardModel): void {
    this.cancelClick.emit(t);
  }

  onChange(t: TripCardModel): void {
    this.changeClick.emit(t);
  }

  onDownload(t: TripCardModel): void {
    this.downloadClick.emit(t);
  }
}
