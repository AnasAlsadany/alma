import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TrainOption, TrainTrip } from '../../../services/models/train.model';

@Component({
  selector: 'app-train-cancellation-tab',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './train-cancellation-tab.component.html',
  styleUrl: './train-cancellation-tab.component.css'
})
export class TrainCancellationTabComponent {
  train = input<TrainOption | null>(null);
  segment = input<TrainTrip | null>(null);
}
