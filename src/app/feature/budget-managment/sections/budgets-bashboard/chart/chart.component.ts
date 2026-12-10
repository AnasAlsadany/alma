import { Component, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewInit, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart } from 'chart.js';
import { TranslateModule } from '@ngx-translate/core';
import { SelectInputComponent, SelectOption } from '../../../../../shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-chart',
  imports: [CommonModule, TranslateModule, FormsModule, SelectInputComponent],
  templateUrl: './chart.component.html',
  styleUrl: './chart.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ChartComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('budgetChart', { static: false }) budgetChartRef!: ElementRef<HTMLCanvasElement>;
  budgetChart: Chart | null = null;
  timePeriod = signal<string>('Last 30 days');
  timePeriodOptions: SelectOption[] = [
    { value: 'Last 7 days', label: 'Last 7 days' },
    { value: 'Last 30 days', label: 'Last 30 days' },
    { value: 'Last 90 days', label: 'Last 90 days' },
    { value: 'Last year', label: 'Last year' }
  ];

  departmentBudgets = [
    { name: 'Admin', assignedBudget: 102000, spendBudget: 38000 },
    { name: 'Finance', assignedBudget: 61000, spendBudget: 61000 },
    { name: 'Sales', assignedBudget: 75000, spendBudget: 61000 },
    { name: 'Operations', assignedBudget: 41000, spendBudget: 28000 },
    { name: 'Development', assignedBudget: 102000, spendBudget: 82000 },
    { name: 'HR', assignedBudget: 82000, spendBudget: 58000 },
  ];

  constructor() {
    // Chart.js is already registered globally in main.ts
  }

  ngOnInit() {
    // Component initialization
  }

  ngAfterViewInit() {
    this.createBudgetChart();
  }

  createBudgetChart() {
    if (this.budgetChartRef && this.departmentBudgets) {
      const ctx = this.budgetChartRef.nativeElement.getContext('2d');
      if (ctx) {
        this.budgetChart = new Chart(ctx, {
          type: 'bar',
          data: {
            labels: this.departmentBudgets.map(dept => dept.name),
            datasets: [
              {
                label: 'Assigned Budget',
                data: this.departmentBudgets.map(dept => dept.assignedBudget),
                backgroundColor: '#4C78FF',
                borderColor: '#4C78FF',
                borderWidth: 1,
                borderRadius: 4,
                borderSkipped: false,
                barThickness: 30,
              },
              {
                label: 'Spend Budget',
                data: this.departmentBudgets.map(dept => dept.spendBudget),
                backgroundColor: '#E8E5E5',
                borderColor: '#E8E5E5',
                borderWidth: 1,
                borderRadius: 4,
                borderSkipped: false,
                barThickness: 30,
              }
            ]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              title: {
                display: true,
                align: 'start',
                text: 'Departmental Budget Allocation',
                font: {
                  size: 18,
                  weight: 'bold'
                },
                color: '#4C78FF',
                padding: {
                  bottom: 30
                }
              },
              legend: {
                display: true,
                position: 'top',
                align: 'end',
                labels: {
                  usePointStyle: true,
                  pointStyle: 'circle',
                  padding: 20,
                  font: {
                    size: 12
                  },
                  color: '#4C78FF'
                }
              },
              tooltip: {
                backgroundColor: 'rgba(0, 0, 0, 0.8)',
                titleColor: '#fff',
                bodyColor: '#fff',
                borderColor: '#ddd',
                borderWidth: 1,
                callbacks: {
                  label: function(context) {
                    const value = context.parsed.y;
                    return context.dataset.label + ': ' + (value !== null ? value.toLocaleString() : '0') + 'k';
                  }
                }
              }
            },
            scales: {
              x: {
                beginAtZero: true,
                grid: {
                  display: false
                },
                ticks: {
                  color: '#7f8c8d',
                  font: {
                    size: 12
                  }
                }
              },
              y: {
                beginAtZero: true,
                ticks: {
                  callback: function(value) {
                    return value + 'k';
                  },
                  color: '#7f8c8d',
                  font: {
                    size: 12
                  }
                },
                grid: {
                  color: 'rgba(0, 0, 0, 0.1)'
                }
              }
            },
            interaction: {
              intersect: false,
              mode: 'index'
            }
          }
        });
      }
    }
  }

  ngOnDestroy() {
    if (this.budgetChart) {
      this.budgetChart.destroy();
    }
  }

  onTimePeriodChange(value: string | number | (string | number)[]): void {
    const period = Array.isArray(value) ? String(value[0]) : String(value);
    this.timePeriod.set(period);
    // You can add logic here to update the chart data based on the selected period
    // this.loadChartData(period);
  }
}
