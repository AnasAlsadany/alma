import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ChartComponent } from './chart/chart.component';
import { CardComponent } from './card/card.component';

@Component({
  selector: 'app-support',
  standalone: true,
  imports: [ChartComponent, CardComponent],
  templateUrl: './support.component.html',
  styleUrl: './support.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SupportComponent {}
