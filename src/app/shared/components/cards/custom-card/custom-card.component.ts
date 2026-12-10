import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-custom-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './custom-card.component.html',
  styleUrls: ['./custom-card.component.css']
})
export class CustomCardComponent {
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() icon: string = '';
  @Input() value: string | number = '';
  @Input() trend: string | number = '';
  @Input() timePeriod: string = '';
  @Input() trendType: 'positive' | 'negative' | 'neutral' = 'neutral';
  @Input() description: string = '';
  @Input() showTrend: boolean = true;
  @Input() customClass: string = '';
  @Input() iconColor: string = '';
  @Input() valueColor: string = '';
  @Input() trendColor: string = '';
  @Input() showDescription: boolean = true;

  formatTrend(trend: string | number): string {
    if (trend === '' || trend === null || trend === undefined) {
      return '';
    }
    const numeric = Number(trend);
    if (!Number.isFinite(numeric)) {
      return String(trend);
    }
    const prefix = numeric > 0 ? '+' : '';
    return `${prefix}${numeric}%`;
  }
}
