import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-cruise-staterooms',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './cruise-staterooms.component.html',
  styleUrl: './cruise-staterooms.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CruiseStateroomsComponent {
  @Input() staterooms: any[] = [];
}
