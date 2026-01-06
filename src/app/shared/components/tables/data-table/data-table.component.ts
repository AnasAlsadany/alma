import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface TableColumn {
  key: string;
  label: string;
  type?: 'text' | 'number' | 'currency' | 'date' | 'badge';
  sortable?: boolean;
  width?: string;
}

export interface TableData {
  [key: string]: any;
}

@Component({
  selector: 'app-data-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './data-table.component.html',
  styleUrls: ['./data-table.component.css']
})
export class DataTableComponent {
  @Input() data: TableData[] = [];
  @Input() columns: TableColumn[] = [];
  @Input() title: string = '';
  @Input() subtitle: string = '';
  @Input() showHeader: boolean = true;
  @Input() striped: boolean = true;
  @Input() hoverable: boolean = true;
  @Input() maxHeight: string = '400px';

  getColumnValue(row: TableData, column: TableColumn): any {
    return row[column.key];
  }

  formatValue(value: any, type: string = 'text'): string {
    if (value === null || value === undefined) return '-';

    switch (type) {
      case 'currency':
        return new Intl.NumberFormat('en-SA', {
          style: 'currency',
          currency: 'SAR',
          minimumFractionDigits: 0
        }).format(value);
      case 'number':
        return new Intl.NumberFormat('en-SA').format(value);
      case 'date':
        return new Date(value).toLocaleDateString();
      default:
        return value.toString();
    }
  }

  getBadgeClass(value: string): string {
    const status = value.toLowerCase();
    switch (status) {
      case 'confirmed':
      case 'completed':
      case 'active':
        return 'badge-success';
      case 'pending':
      case 'processing':
        return 'badge-warning';
      case 'cancelled':
      case 'declined':
      case 'inactive':
        return 'badge-danger';
      default:
        return 'badge-default';
    }
  }
}
