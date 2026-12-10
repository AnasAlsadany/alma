import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cruise-ship-info',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-ship-info.component.html',
  styleUrl: './cruise-ship-info.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CruiseShipInfoComponent {
  shipHighlights = input<string[]>([]);
  shipFacts = input<any[]>([]);
  cruise = input<any>();
}
