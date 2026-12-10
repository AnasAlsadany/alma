import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { TrainOption, TrainTrip } from '../../../services/models/train.model';

@Component({
  selector: 'app-train-modification-tab',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './train-modification-tab.component.html',
  styleUrl: './train-modification-tab.component.css'
})
export class TrainModificationTabComponent {
  train = input<TrainOption | null>(null);
  segment = input<TrainTrip | null>(null);
}
