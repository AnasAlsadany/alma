import { Component, Input, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DonutChartData {
  name: string;
  value: number;
  amount?: number;
  color?: string;
}

@Component({
  selector: 'app-donut-chart',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './donut-chart.component.html',
  styleUrls: ['./donut-chart.component.css']
})
export class DonutChartComponent implements OnInit, OnDestroy {
  @Input() data: DonutChartData[] = [];
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() showLegend: boolean = true;
  @Input() showValues: boolean = true;
  @Input() size: number = 200;
  @Input() strokeWidth: number = 20;
  @Input() colors: string[] = ['#dc2626', '#ea580c', '#d97706', '#ca8a04', '#65a30d', '#16a34a'];

  @ViewChild('chartContainer', { static: true }) chartContainer!: ElementRef;

  private svg: any;
  private total: number = 0;
  private radius: number = 0;
  private circumference: number = 0;

  ngOnInit(): void {
    this.calculateTotal();
    this.createChart();
  }

  ngOnDestroy(): void {
    if (this.svg) {
      this.svg.remove();
    }
  }

  private calculateTotal(): void {
    this.total = this.data.reduce((sum, item) => sum + item.value, 0);
    this.radius = (this.size - this.strokeWidth) / 2;
    this.circumference = 2 * Math.PI * this.radius;
  }

  private createChart(): void {
    if (!this.chartContainer) return;

    // Clear previous chart
    this.chartContainer.nativeElement.innerHTML = '';

    // Create SVG
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('width', this.size.toString());
    this.svg.setAttribute('height', this.size.toString());
    this.svg.setAttribute('viewBox', `0 0 ${this.size} ${this.size}`);

    const centerX = this.size / 2;
    const centerY = this.size / 2;

    let currentAngle = -90; // Start from top

    this.data.forEach((item, index) => {
      const percentage = (item.value / this.total) * 100;
      const angle = (percentage / 100) * 360;

      const startAngle = currentAngle;
      const endAngle = currentAngle + angle;

      // Create arc path
      const path = this.createArcPath(centerX, centerY, this.radius, startAngle, endAngle);

      // Create path element
      const pathElement = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathElement.setAttribute('d', path);
      pathElement.setAttribute('fill', 'none');
      pathElement.setAttribute('stroke', this.colors[index % this.colors.length]);
      pathElement.setAttribute('stroke-width', this.strokeWidth.toString());
      pathElement.setAttribute('stroke-linecap', 'round');

      this.svg.appendChild(pathElement);

      currentAngle += angle;
    });

    // Add center text
    const centerText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    centerText.setAttribute('x', centerX.toString());
    centerText.setAttribute('y', centerY.toString());
    centerText.setAttribute('text-anchor', 'middle');
    centerText.setAttribute('dominant-baseline', 'middle');
    centerText.setAttribute('font-size', '14');
    centerText.setAttribute('font-weight', '600');
    centerText.setAttribute('fill', 'var(--main-text, #1f2937)');
    centerText.textContent = 'Total';

    this.svg.appendChild(centerText);

    this.chartContainer.nativeElement.appendChild(this.svg);
  }

  private createArcPath(centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number): string {
    const start = this.polarToCartesian(centerX, centerY, radius, endAngle);
    const end = this.polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

    return [
      'M', start.x, start.y,
      'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y
    ].join(' ');
  }

  private polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  }

  getPercentage(value: number): number {
    return Math.round((value / this.total) * 100);
  }

  getColor(index: number): string {
    return this.colors[index % this.colors.length];
  }
}
