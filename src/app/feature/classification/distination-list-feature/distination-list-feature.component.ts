import { Component, OnDestroy, OnInit, ChangeDetectionStrategy, signal } from '@angular/core';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
  TableConfig,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { CorporateService } from '../../corporate/corporate.service';
import { CommonModule } from '@angular/common';
import { AddDestinationComponent } from '../add-destination/add-destination.component';
import { EditClassificationComponent } from '../edit-classification/edit-classification.component';
import { ViewClassificationComponent } from '../view-classification/view-classification.component';
import {
  ClassificationData,
  Classification,
} from '../classification.interface';
import { ClassificationService } from '../classification.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-distination-list-feature',
  imports: [
    CustomTableComponent,
    CommonModule,
    AddDestinationComponent,
    EditClassificationComponent,
    ViewClassificationComponent,
  ],
  templateUrl: './distination-list-feature.component.html',
  styleUrl: './distination-list-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class DistinationListFeatureComponent implements OnInit, OnDestroy {
  showAddModal = signal<boolean>(false);
  showEditModal = signal<boolean>(false);
  showViewModal = signal<boolean>(false);
  selectedRow = signal<any>(null);
  private subscription = new Subscription();
  classifications = signal<Classification[]>([]);
  loading = signal<boolean>(false);
  

  columns = [
    {
      key: 'name',
      label: 'Name',
      sortable: true,
      filterable: true,
    },
    {
      key: 'description',
      label: 'Description',
      sortable: true,
      filterable: true,
    },
    {
      key: 'user_count',
      label: 'No of Users',
      sortable: true,
      filterable: true,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      filterable: true,
    },
  ];
  actions = [
    { label: '', icon: 'edit', action: (row: any) => this.editRow(row) },
    { label: '', icon: 'view', action: (row: any) => this.viewRow(row) },
    { label: '', icon: 'delete', action: (row: any) => this.deleteRow(row) },
  ];
  config = {
    title: 'Classifications',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
  };

  constructor(
    private dataService: CorporateService,
    private classificationService: ClassificationService
  ) {}

  ngOnInit(): void {
    this.loadClassifications();

    // Listen to service events
    this.subscription.add(
      this.classificationService.openAddModal$.subscribe((modalEvent) => {

        if (modalEvent.open && modalEvent.type === 'destination') {
          this.showAddModal.set(true);
        }
      })
    );

    this.subscription.add(
      this.classificationService.openEditModal$.subscribe((data) => {
        if (data) {
          this.selectedRow.set(data);
          this.showEditModal.set(true);
        }
      })
    );
  }

  loadClassifications(): void {
    this.loading.set(true);
    this.classificationService.getAllClassifications().subscribe({
      next: (response) => {
        const classifications = response.data || [];

        this.classifications.set(classifications.map((classification) => ({
          ...classification,
          user_count: classification.users ? classification.users.length : 0,
          status: classification.is_active ? 'Active' : 'Inactive',
        })) as any);

        this.loading.set(false);
      },
      error: () => {
        this.classifications.set([]);
        this.loading.set(false);
      },
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
  // Modal handlers
  public openAddModal(): void {
    this.showAddModal.set(true);
  }

  testService(): void {
    this.classificationService.openAddModal('destination');
  }

  closeAddModal(): void {
    this.showAddModal.set(false);
    this.classificationService.closeModals();
  }

  openEditModal(): void {
    this.showEditModal.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
    this.selectedRow.set(null);
    this.classificationService.closeModals();
  }

  openViewModal(): void {
    this.showViewModal.set(true);
  }

  closeViewModal(): void {
    this.showViewModal.set(false);
    this.selectedRow.set(null);
  }

  onAddClassification(data: any): void {
    this.loadClassifications(); // Reload the list after adding
    this.closeAddModal();
  }

  onEditClassification(data: any): void {
    this.loadClassifications(); // Reload the list after editing
    this.closeEditModal();
  }

  onViewClassification(): void {
    // View modal is already open, just close it
    this.closeViewModal();
  }

  // Table action handlers
  editRow(row: any): void {
    this.classificationService.openEditModal(row, 'destination');
  }

  deleteRow(row: any): void {
    this.classificationService.deleteClassification(row.id).subscribe({
      next: () => {
        this.loadClassifications(); // Reload the list after deletion
      },
      error: () => {
        // Handle error silently or show user-friendly message
      },
    });
  }

  viewRow(row: any): void {
    this.selectedRow.set(row);
    this.showViewModal.set(true);
  }

  onRowClick(row: any): void {
    // Handle row click if needed
  }

  onRowSelect(row: any): void {
    // Handle row select if needed
  }

  onRowDeselect(row: any): void {
    // Handle row deselect if needed
  }

  onRowBulkAction(row: any): void {
    // Handle bulk action if needed
  }
}
