import { Component, EventEmitter, Input, Output, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { CheckboxInputComponent } from "../../../../shared/components/inputs/checkbox-input/checkbox-input.component";
import { TextareaInputComponent } from "../../../../shared/components/inputs";

@Component({
  selector: 'app-request-view',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule, CustomTableComponent, CheckboxInputComponent, TextareaInputComponent],
  templateUrl: './request-view.component.html',
  styleUrl: './request-view.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RequestViewComponent {
  @Input() visible: boolean = false;
  @Output() close = new EventEmitter<void>();

  constructor(private translate: TranslateService) {}

  data = signal<any[]>([
    {
      requested_date: '14/05/2025',
      type: 'Reissue (FullBooking)',
      status: 'Inprogress',
    },
  ]);

  passengers = signal<any[]>([
    { id: 1, name: 'Ahmed Raisi', selected: true },
  ]);

  refundSectors = signal<any[]>([
    { id: 1, sector: 'Jeddah to Dubai (Sun, 22 Jun 2025)', selected: true },
  ]);

  remark = signal<string>('Modifying trip');
  tmcRemark = signal<string>('Modifying trip');
  
  columns = signal<any[]>([
    { key: 'requested_date', label: 'REQUESTED_DATE' },
    { key: 'type', label: 'REQUEST_TYPE' },
    { key: 'status', label: 'STATUS' },
  ]);
  
  actions = signal<any[]>([
    { label: '', icon: 'view', action: (row: any) => this.viewRequest(row) },
  ]);

  viewRequest(row: any): void {
    // Handle view request action
  }
  
  config = signal<any>({
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [10, 25, 50]
  });

  onClose(): void {
    this.close.emit();
  }
}

