import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { EditTripPurposeComponent } from '../edit-trip-purpose/edit-trip-purpose.component';
import { ViewTripPurposeComponent } from '../view-trip-purpose/view-trip-purpose.component';
import { TripPurposeService } from '../trip-purpose.service';
import { SnackbarService } from '../../../../shared/components/snackbar';

@Component({
  selector: 'app-archived-trip-purpose',
  imports: [CommonModule, TranslateModule, CustomTableComponent, EditTripPurposeComponent, ViewTripPurposeComponent],
  templateUrl: './archived-trip-purpose.component.html',
  styleUrl: './archived-trip-purpose.component.css',
})
export class ArchivedTripPurposeComponent {
  showAddModal = false;
  showEditModal = false;
  showViewModal = false;
  selectedRow: any = null;
  archivedTripPurpose: any = [];

  constructor(
    private tripPurposeService: TripPurposeService,
    private snackbarService: SnackbarService
  ) {}
  ngOnInit(): void {
    this.getAllTripPurposes();
  }

  getAllTripPurposes(): void {
    this.loading = true;
    this.tripPurposeService.getAllTripPurposes({ is_active: false }).subscribe({
      next: (response) => {
        this.archivedTripPurpose = response.data || [];
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading archived trip purposes:', error);
        this.archivedTripPurpose = [];
        this.loading = false;
        this.snackbarService.error(
          error.message || 'Failed to get archived trip purposes'
        );
      },
    });
  }


  loading = false;

  columns = [
    {
      key: 'trip_for',
      label: 'TRIP_FOR',
      sortable: true,
      filterable: true,
    },
    {
      key: 'trip_code',
      label: 'TRIP_CODE',
      sortable: true,
      filterable: true,
    },
    {
      key: 'trip_purpose_type',
      label: 'TRIP_PURPOSE_TYPE',
      sortable: true,
      filterable: true,
    },
    {
      key: 'created_at',
      label: 'CREATED_AT',
      sortable: true,
      filterable: true,
    },
  ];

  actions = [
    { label: '', icon: 'edit', action: (row: any) => this.editRow(row) },
    { label: '', icon: 'view', action: (row: any) => this.viewRow(row) },
  ];

  config = {
    title: 'ARCHIVED_TRIP_PURPOSES',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
  };

  editRow(row: any) {
    this.showEditModal = true;
    this.selectedRow = row;
  }

  deleteRow(row: any) {
    // Delete row implementation
  }

  viewRow(row: any) {
    this.selectedRow = row;
    this.showViewModal = true;
  }

  onRowClick(row: any) {
    // Handle row click
  }

  onRowSelect(row: any) {
    // Handle row selection
  }

  onRowDeselect(row: any) {
    // Handle row deselection
  }

  onRowBulkAction(row: any) {
    // Handle bulk action
  }

  onEditTripPurpose(updatedTripPurpose: any) {
    // Reload the list after update - you may need to implement this method
    this.closeEditModal();
  }

  closeViewModal() {
    this.showViewModal = false;
    this.selectedRow = null;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.selectedRow = null;
  }

  onViewToEdit() {
    this.showViewModal = false;
    this.showEditModal = true;
  }
}
