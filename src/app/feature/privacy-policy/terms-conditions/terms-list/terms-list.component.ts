import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { TranslateModule } from "@ngx-translate/core";
import { CustomTableComponent } from "../../../../shared/components/tables/custom-table/custom-table.component";
import { TermsService } from '../terms.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { TermsConditions, TermsResponse } from '../terms.interface';
import { CreateTermsComponent } from '../create-terms/create-terms.component';
import { TermsEditComponent } from './terms-edit/terms-edit.component';

@Component({
  selector: 'app-terms-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeadComponent, CustomBtnComponent, TranslateModule, CustomTableComponent, CreateTermsComponent, TermsEditComponent],
  templateUrl: './terms-list.component.html',
  styleUrl: './terms-list.component.css'
})
export class TermsListComponent implements OnInit {

  termsConditions: TermsConditions[] = [];
  loading = false;
  showCreateModal = false;
  showEditModal = false;
  selectedTerms: TermsConditions | null = null;
  columns: any[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'description', label: 'Description', sortable: false },
    { key: 'is_active', label: 'Status', sortable: true, type: 'status' },
    { key: 'created_at', label: 'Created Date', sortable: true, type: 'date' }
  ];
  actions: any[] = [
    { label: '', action: (item: any) => this.editTerms(item), icon: 'edit' },
    { label: '', action: (item: any) => this.deleteTerms(item), icon: 'delete' }
  ];
  config: any = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 10,
    pageSizeOptions: [1 ,5, 10 , 15],
    totalItems: 0
  };
  filter: any = { is_active: '', search: '' };
  page = 1;
  lastPage = 1;
  totalItems = 0;
  paginationLinks: any[] = [];
  hasPrevPage = false;
  hasNextPage = false;

  // UI state to mimic staff list design
  // Page size selector
  isPageSizeOpen = false;
  pageSizeOptions = [1, 5, 10, 15];

  isStatusDropdownOpen = false;
  statuses = [
    { id: 1, name: 'Active' },
    { id: 0, name: 'Inactive' },
  ];

  constructor(
    private termsService: TermsService,
    private snackbarService: SnackbarService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadTermsConditions();
  }

  loadTermsConditions(page: number = 1, pageSize: number = 10) {
    this.loading = true;
    this.page = page;
    this.termsService.getTermsConditions(page, pageSize, this.filter).subscribe({
      next: (response: TermsResponse) => {
        this.termsConditions = response.data || [];
        this.config.totalItems = response.total || 0;
        this.totalItems = response.total || 0;
        this.lastPage = response.last_page || 1;
        this.paginationLinks = response.links || [];
        this.hasPrevPage = !!response.prev_page_url;
        this.hasNextPage = !!response.next_page_url;
        this.loading = false;
      },
      error: (error) => {
        this.snackbarService.error(error.message || 'Failed to load terms conditions');
        this.termsConditions = [];
        this.loading = false;
      }
    });
  }

  createTerms() {
    this.showCreateModal = true;
  }

  editTerms(item: TermsConditions) {
    this.selectedTerms = item;
    this.showEditModal = true;
  }

  closeCreateModal() {
    this.showCreateModal = false;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.selectedTerms = null;
  }

  onTermsCreated() {
    this.showCreateModal = false;
    this.loadTermsConditions();
  }

  onTermsUpdated() {
    this.showEditModal = false;
    this.selectedTerms = null;
    this.loadTermsConditions();
  }

  deleteTerms(item: TermsConditions) {
    this.termsService.deleteTermsConditions(item.id!).subscribe({
      next: () => {
        this.snackbarService.success('Terms conditions deleted successfully!');
        this.loadTermsConditions();
      },
      error: (error) => {
        this.snackbarService.error(error.message || 'Failed to delete terms conditions');
      }
    });
  }

  onTableAction(event: any) {
    if (event.action === 'pageChange') {
      this.loadTermsConditions(event.page, this.config.pageSize);
    } else if (event.action === 'pageSizeChange') {
      this.config.pageSize = event.pageSize;
      this.loadTermsConditions(1, event.pageSize);
    } else if (event.action === 'search') {
      this.filter.search = event.searchTerm;
      this.loadTermsConditions(1, this.config.pageSize);
    }
  }

  applyFilters() {
    this.loadTermsConditions(1, this.config.pageSize);
  }

  clearFilters() {
    this.filter = { is_active: '', search: '' };
    this.loadTermsConditions(1, this.config.pageSize);
  }

  goToPage(p: number) {
    if (p < 1 || p > this.lastPage || p === this.page) return;
    this.loadTermsConditions(p, this.config.pageSize);
  }

  // Custom dropdown helpers (match staff list behavior)
  toggleStatusDropdown() {
    this.isStatusDropdownOpen = !this.isStatusDropdownOpen;
  }

  // Trigger handlers to stop propagation
  onStatusTrigger(event: MouseEvent) {
    event.stopPropagation();
    this.toggleStatusDropdown();
  }

  onPageSizeTrigger(event: MouseEvent) {
    event.stopPropagation();
    this.togglePageSizeDropdown();
  }

  selectStatus(id: any) {
    this.filter.is_active = id;
    this.isStatusDropdownOpen = false;
    this.applyFilters();
  }

  getSelectedStatusText(): string {
    const found = this.statuses.find(s => String(s.id) === String(this.filter.is_active));
    return found ? found.name : 'All status';
  }

  onSearchChange(term: string) {
    this.filter.search = term || '';
    this.loadTermsConditions(1, this.config.pageSize);
  }

  firstPage() { this.goToPage(1); }
  goToLastPage() { this.goToPage(this.lastPage); }

  // Page size dropdown helpers
  togglePageSizeDropdown() {
    this.isPageSizeOpen = !this.isPageSizeOpen;
  }

  getSelectedPageSizeText(): string {
    return String(this.config.pageSize);
  }

  changePageSize(size: number) {
    this.config.pageSize = size;
    this.isPageSizeOpen = false;
    this.loadTermsConditions(1, this.config.pageSize);
  }

  // Close all dropdowns when clicking outside
  @HostListener('document:click')
  onDocumentClick() {
    this.isStatusDropdownOpen = false;
    this.isPageSizeOpen = false;
  }
}
