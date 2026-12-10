import { Component, Input, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface BarChartData {
  label: string;
  value: number;
  secondaryValue?: number;
  color?: string;
}

@Component({
  selector: 'app-bar-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './bar-chart.component.html',
  styleUrls: ['./bar-chart.component.css']
})
export class BarChartComponent implements OnInit, OnDestroy {
  @Input() data: BarChartData[] = [];
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() showValues: boolean = true;
  @Input() showSecondaryValues: boolean = true;
  @Input() height: number = 300;
  @Input() barColor: string = '#dc2626';
  @Input() secondaryBarColor: string = '#3b82f6';
  @Input() maxValue: number = 0;

  @ViewChild('chartContainer', { static: true }) chartContainer!: ElementRef;

  private svg: any;
  private margin = { top: 20, right: 30, bottom: 40, left: 40 };
  private width: number = 0;
  private chartHeight: number = 0;

  ngOnInit(): void {
    this.calculateDimensions();
    this.createChart();
  }

  ngOnDestroy(): void {
    if (this.svg) {
      this.svg.remove();
    }
  }

  private calculateDimensions(): void {
    this.width = 400 - this.margin.left - this.margin.right;
    this.chartHeight = this.height - this.margin.top - this.margin.bottom;

    if (this.maxValue === 0) {
      this.maxValue = Math.max(...this.data.map(d => Math.max(d.value, d.secondaryValue || 0)));
    }
  }

  private createChart(): void {
    if (!this.chartContainer || this.data.length === 0) return;

    // Clear previous chart
    this.chartContainer.nativeElement.innerHTML = '';

    // Create SVG
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('width', '400');
    this.svg.setAttribute('height', this.height.toString());
    this.svg.setAttribute('viewBox', `0 0 400 ${this.height}`);

    const barWidth = this.width / this.data.length;
    const barSpacing = barWidth * 0.1;
    const actualBarWidth = (barWidth - barSpacing) / 2;

    this.data.forEach((item, index) => {
      const x = this.margin.left + (index * barWidth) + barSpacing / 2;

      // Primary bar
      const primaryHeight = (item.value / this.maxValue) * this.chartHeight;
      const primaryY = this.margin.top + this.chartHeight - primaryHeight;

      const primaryBar = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      primaryBar.setAttribute('x', x.toString());
      primaryBar.setAttribute('y', primaryY.toString());
      primaryBar.setAttribute('width', actualBarWidth.toString());
      primaryBar.setAttribute('height', primaryHeight.toString());
      primaryBar.setAttribute('fill', this.barColor);
      primaryBar.setAttribute('rx', '2');

      this.svg.appendChild(primaryBar);

      // Secondary bar (if exists)
      if (item.secondaryValue && this.showSecondaryValues) {
        const secondaryHeight = (item.secondaryValue / this.maxValue) * this.chartHeight;
        const secondaryY = this.margin.top + this.chartHeight - secondaryHeight;
        const secondaryX = x + actualBarWidth;

        const secondaryBar = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        secondaryBar.setAttribute('x', secondaryX.toString());
        secondaryBar.setAttribute('y', secondaryY.toString());
        secondaryBar.setAttribute('width', actualBarWidth.toString());
        secondaryBar.setAttribute('height', secondaryHeight.toString());
        secondaryBar.setAttribute('fill', this.secondaryBarColor);
        secondaryBar.setAttribute('rx', '2');

        this.svg.appendChild(secondaryBar);
      }

      // Labels
      const labelY = this.height - 10;
      const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      label.setAttribute('x', (x + barWidth / 2).toString());
      label.setAttribute('y', labelY.toString());
      label.setAttribute('text-anchor', 'middle');
      label.setAttribute('font-size', '12');
      label.setAttribute('fill', 'var(--secondary-text, #6b7280)');
      label.textContent = item.label;

      this.svg.appendChild(label);

      // Values on bars
      if (this.showValues) {
        const valueY = primaryY - 5;
        const valueText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        valueText.setAttribute('x', (x + actualBarWidth / 2).toString());
        valueText.setAttribute('y', valueY.toString());
        valueText.setAttribute('text-anchor', 'middle');
        valueText.setAttribute('font-size', '10');
        valueText.setAttribute('font-weight', '600');
        valueText.setAttribute('fill', 'var(--main-text, #1f2937)');
        valueText.textContent = item.value.toString();

        this.svg.appendChild(valueText);
      }
    });

    this.chartContainer.nativeElement.appendChild(this.svg);
  }

  getMaxValue(): number {
    return this.maxValue;
  }
}
