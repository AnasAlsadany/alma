import { Component, OnInit, OnDestroy } from '@angular/core';
import { CustomTableComponent } from '../../../../shared/components/tables/custom-table/custom-table.component';
import { TripPurposeService, TripPurpose } from '../trip-purpose.service';
import { Subscription } from 'rxjs';
import { EditTripPurposeComponent } from "../edit-trip-purpose/edit-trip-purpose.component";
import { ViewTripPurposeComponent } from "../view-trip-purpose/view-trip-purpose.component";
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-active-trip-purpose',
  imports: [CustomTableComponent, EditTripPurposeComponent, ViewTripPurposeComponent, CommonModule, TranslateModule],
  templateUrl: './active-trip-purpose.component.html',
  styleUrl: './active-trip-purpose.component.css',
})


export class ActiveTripPurposeComponent implements OnInit, OnDestroy {
  showAddModal = false;
  showEditModal = false;
  showViewModal = false;
  selectedRow: any = null;
  ActiveTripPurpose: TripPurpose[] = [];
  loading = false;
  private subscription = new Subscription();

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
    { label: '' , icon: 'edit', action: (row: any) => this.editRow(row)},
    { label: '' , icon: 'view', action: (row: any) => this.viewRow(row)},
  ];

  config = {
    title: 'ACTIVE_TRIP_PURPOSES',
    showSearch: true,
    showBulkActions: false,
    showPagination: true,
    showPageSizeSelector: true,
  };

  constructor(private tripPurposeService: TripPurposeService) {}

  ngOnInit(): void {
    this.loadTripPurposes();
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  loadTripPurposes(): void {
    this.loading = true;
    this.subscription.add(
      this.tripPurposeService.getAllTripPurposes({ is_active: true }).subscribe({
        next: (response) => {
          this.ActiveTripPurpose = response.data || [];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading trip purposes:', error);
          this.ActiveTripPurpose = [];
          this.loading = false;
        }
      })
    );
  }

  viewRow(row: any) {
    this.selectedRow = row;
    this.showViewModal = true;
  }

  editRow(row: any) {
    this.selectedRow = row;
    this.showEditModal = true;
  }

  deleteRow(row: any) {
      this.subscription.add(
        this.tripPurposeService.deleteTripPurpose(row.id).subscribe({
          next: () => {
            this.loadTripPurposes(); // Reload the list after deletion
          },
          error: (error) => {
            console.error('Error deleting trip purpose:', error);
          }
        })
      );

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
    this.loadTripPurposes(); // Reload the list after update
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
