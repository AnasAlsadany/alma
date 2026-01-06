import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";
import { TranslateModule } from "@ngx-translate/core";
import { CustomTableComponent } from "../../../shared/components/tables/custom-table/custom-table.component";
import { HelpService } from '../help.service';
import { SnackbarService } from '../../../shared/components/snackbar/snackbar.service';
import { FAQ, FAQResponse } from './faq.interface';
import { FaqCreateComponent } from './faq-create/faq-create.component';
import { FaqEditComponent } from './faq-edit/faq-edit.component';

@Component({
  selector: 'app-faq',
  imports: [CommonModule, FormsModule, PageHeadComponent, CustomBtnComponent, TranslateModule, CustomTableComponent, FaqCreateComponent, FaqEditComponent],
  templateUrl: './faq.component.html',
  styleUrl: './faq.component.css'
})
export class FaqComponent implements OnInit {

  faqs: FAQ[] = [];
  loading = false;
  showCreateModal = false;
  showEditModal = false;
  selectedFAQ: FAQ | null = null;
  columns: any[] = [
    { key: 'name', label: 'Question', sortable: true },
    { key: 'description', label: 'Answer', sortable: false },
    { key: 'is_active', label: 'Status', sortable: true, type: 'status' },
    { key: 'service_type', label: 'Service', sortable: true, type: 'service' }
  ];
  actions: any[] = [
    { label: '', action: (item: any) => this.editFAQ(item), icon: 'edit' },
    { label: '', action: (item: any) => this.deleteFAQ(item), icon: 'delete' }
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
  filter: any = { is_active: '', service_type: '', search: '' };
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
  isServiceDropdownOpen = false;
  statuses = [
    { id: 1, name: 'Active' },
    { id: 0, name: 'Inactive' },
  ];
  services = [
    { id: 'flight', name: 'Flight' },
    { id: 'hotel', name: 'Hotel' },
    { id: 'train', name: 'Train' },
    { id: 'visa', name: 'Visa' },
    { id: 'insurance', name: 'Insurance' },
    { id: 'esim', name: 'eSIM' },
    { id: 'excursion', name: 'Excursion' },
    { id: 'cruise', name: 'Cruise' },
    { id: 'cab', name: 'Cab' },
    { id: 'holidays', name: 'Holidays' },
  ];
  filterOptions: any[] = [];

  constructor(
    private helpService: HelpService,
    private snackbarService: SnackbarService,
    private router: Router
  ) {}

  ngOnInit() {
    this.loadFAQs();
  }

  loadFAQs(page: number = 1, pageSize: number = 10) {
    this.loading = true;
    this.page = page;
    this.helpService.getFAQs(page, pageSize, this.filter).subscribe({
      next: (response: FAQResponse) => {
        this.faqs = response.data || [];
        this.config.totalItems = response.total || 0;
        this.totalItems = response.total || 0;
        this.lastPage = response.last_page || 1;
        this.paginationLinks = response.links || [];
        this.hasPrevPage = !!response.prev_page_url;
        this.hasNextPage = !!response.next_page_url;
        this.loading = false;
      },
      error: (error) => {
        this.snackbarService.error(error.message || 'Failed to load FAQs');
        this.faqs = [];
        this.loading = false;
      }
    });
  }

  createFAQ() {
    this.showCreateModal = true;
  }

  editFAQ(item: FAQ) {
    this.selectedFAQ = item;
    this.showEditModal = true;
  }

  closeCreateModal() {
    this.showCreateModal = false;
  }

  closeEditModal() {
    this.showEditModal = false;
    this.selectedFAQ = null;
  }

  onFAQCreated() {
    this.showCreateModal = false;
    this.loadFAQs();
  }

  onFAQUpdated() {
    this.showEditModal = false;
    this.selectedFAQ = null;
    this.loadFAQs();
  }

  deleteFAQ(item: FAQ) {
    if (confirm('Are you sure you want to delete this FAQ?')) {
      this.helpService.deleteFAQ(item.id!).subscribe({
        next: () => {
          this.snackbarService.success('FAQ deleted successfully!');
          this.loadFAQs();
        },
        error: (error) => {
          this.snackbarService.error(error.message || 'Failed to delete FAQ');
        }
      });
    }
  }

  onTableAction(event: any) {
    if (event.action === 'pageChange') {
      this.loadFAQs(event.page, this.config.pageSize);
    } else if (event.action === 'pageSizeChange') {
      this.config.pageSize = event.pageSize;
      this.loadFAQs(1, event.pageSize);
    } else if (event.action === 'search') {
      this.filter.search = event.searchTerm;
      this.loadFAQs(1, this.config.pageSize);
    }
  }

  applyFilters() {
    this.loadFAQs(1, this.config.pageSize);
  }

  clearFilters() {
    this.filter = { is_active: '', service_type: '' };
    this.loadFAQs(1, this.config.pageSize);
  }

  goToPage(p: number) {
    if (p < 1 || p > this.lastPage || p === this.page) return;
    this.loadFAQs(p, this.config.pageSize);
  }

  // Custom dropdown helpers (match staff list behavior)
  toggleStatusDropdown() {
    this.isStatusDropdownOpen = !this.isStatusDropdownOpen;
    if (this.isStatusDropdownOpen) this.isServiceDropdownOpen = false;
  }

  toggleServiceDropdown() {
    this.isServiceDropdownOpen = !this.isServiceDropdownOpen;
    if (this.isServiceDropdownOpen) this.isStatusDropdownOpen = false;
  }

  // Trigger handlers to stop propagation
  onStatusTrigger(event: MouseEvent) {
    event.stopPropagation();
    this.toggleStatusDropdown();
  }

  onServiceTrigger(event: MouseEvent) {
    event.stopPropagation();
    this.toggleServiceDropdown();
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

  selectService(id: string) {
    this.filter.service_type = id;
    this.isServiceDropdownOpen = false;
    this.applyFilters();
  }

  getSelectedStatusText(): string {
    const found = this.statuses.find(s => String(s.id) === String(this.filter.is_active));
    return found ? found.name : 'All status';
  }

  getSelectedServiceText(): string {
    const found = this.services.find(s => String(s.id) === String(this.filter.service_type));
    return found ? found.name : 'All services';
  }

  onSearchChange(term: string) {
    this.filter.search = term || '';
    this.loadFAQs(1, this.config.pageSize);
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
    this.loadFAQs(1, this.config.pageSize);
  }

  // Close all dropdowns when clicking outside
  @HostListener('document:click')
  onDocumentClick() {
    this.isStatusDropdownOpen = false;
    this.isServiceDropdownOpen = false;
    this.isPageSizeOpen = false;
  }
}
