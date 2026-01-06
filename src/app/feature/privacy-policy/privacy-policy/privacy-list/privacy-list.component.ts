import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { TranslateModule } from "@ngx-translate/core";
import { CustomTableComponent } from "../../../../shared/components/tables/custom-table/custom-table.component";
import { PrivacyService } from '../../privacy.service';
import { SnackbarService } from '../../../../shared/components/snackbar/snackbar.service';
import { PrivacyPolicy, PrivacyResponse } from './privacy.interface';
import { CreatePrivacyComponent } from '../create-privacy/create-privacy.component';
import { PrivacyEditComponent } from './privacy-edit/privacy-edit.component';

@Component({
  selector: 'app-privacy-list',
  standalone: true,
  imports: [CommonModule, FormsModule, PageHeadComponent, CustomBtnComponent, TranslateModule, CustomTableComponent, CreatePrivacyComponent, PrivacyEditComponent],
  templateUrl: './privacy-list.component.html',
  styleUrl: './privacy-list.component.css'
})
export class PrivacyListComponent implements OnInit {

  privacyPolicies: PrivacyPolicy[] = [];
  loading = false;
  showCreateModal = false;
  showEditModal = false;
  selectedPrivacy: PrivacyPolicy | null = null;
  columns: any[] = [
    { key: 'name', label: 'Name', sortable: true },
    { key: 'description', label: 'Description', sortable: false },
    { key: 'is_active', label: 'Status', sortable: true, type: 'status' },
    { key: 'created_at', label: 'Created Date', sortable: true, type: 'date' }
  ];
  actions: any[] = [
    { label: '', action: (item: any) => this.editPrivacy(item), icon: 'edit' },
    { label: '', action: (item: any) => this.deletePrivacy(item), icon: 'delete' }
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
    private privacyService: PrivacyService,
    private snackbarService: SnackbarService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadPrivacyPolicies();
  }

  loadPrivacyPolicies(page: number = 1, pageSize: number = 10) {
    this.loading = true;
    this.page = page;
    this.privacyService.getPrivacyPolicies(page, pageSize, this.filter).subscribe({
      next: (response: PrivacyResponse) => {
        this.privacyPolicies = response.data || [];
        this.config.totalItems = response.total || 0;
        this.totalItems = response.total || 0;
        this.lastPage = response.last_page || 1;
        this.paginationLinks = response.links || [];
        this.hasPrevPage = !!response.prev_page_url;
        this.hasNextPage = !!response.next_page_url;
        this.loading = false;
      },
      error: (error) => {
        this.snackbarService.error(error.message || 'Failed to load privacy policies');
        this.privacyPolicies = [];
        this.loading = false;
      }
    });
  }

  createPrivacy() {
    this.showCreateModal = true;
  }

  editPrivacy(item: PrivacyPolicy) {
    this.selectedPrivacy = item;
    this.showEditModal = true;
  }

  closeCreateModal() {
    this.showCreateModal = false;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.selectedPrivacy = null;
  }

  onPrivacyCreated() {
    this.showCreateModal = false;
    this.loadPrivacyPolicies();
  }

  onPrivacyUpdated() {
    this.showEditModal = false;
    this.selectedPrivacy = null;
    this.loadPrivacyPolicies();
  }

  deletePrivacy(item: PrivacyPolicy) {
    this.privacyService.deletePrivacyPolicy(item.id!).subscribe({
      next: () => {
        this.snackbarService.success('Privacy policy deleted successfully!');
        this.loadPrivacyPolicies();
      },
      error: (error) => {
        this.snackbarService.error(error.message || 'Failed to delete privacy policy');
      }
    });
  }

  onTableAction(event: any) {
    if (event.action === 'pageChange') {
      this.loadPrivacyPolicies(event.page, this.config.pageSize);
    } else if (event.action === 'pageSizeChange') {
      this.config.pageSize = event.pageSize;
      this.loadPrivacyPolicies(1, event.pageSize);
    } else if (event.action === 'search') {
      this.filter.search = event.searchTerm;
      this.loadPrivacyPolicies(1, this.config.pageSize);
    }
  }

  applyFilters() {
    this.loadPrivacyPolicies(1, this.config.pageSize);
  }

  clearFilters() {
    this.filter = { is_active: '', search: '' };
    this.loadPrivacyPolicies(1, this.config.pageSize);
  }

  goToPage(p: number) {
    if (p < 1 || p > this.lastPage || p === this.page) return;
    this.loadPrivacyPolicies(p, this.config.pageSize);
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
    this.loadPrivacyPolicies(1, this.config.pageSize);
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
    this.loadPrivacyPolicies(1, this.config.pageSize);
  }

  // Close all dropdowns when clicking outside
  @HostListener('document:click')
  onDocumentClick() {
    this.isStatusDropdownOpen = false;
    this.isPageSizeOpen = false;
  }
}
