import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface PaginationData {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
}

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './pagination.component.html',
  styleUrl: './pagination.component.css',
})
export class PaginationComponent implements OnInit, OnChanges {
  @Input() paginationData!: PaginationData;
  @Input() showInfo: boolean = true;
  @Input() showControls: boolean = true;
  @Output() pageChange = new EventEmitter<number>();

  currentPage: number = 1;
  totalPages: number = 0;
  totalItems: number = 0;
  pageSize: number = 0;
  from: number = 0;
  to: number = 0;

  ngOnInit() {
    this.updatePaginationData();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['paginationData']) {
      this.updatePaginationData();
    }
  }

  private updatePaginationData() {
    if (this.paginationData) {
      this.currentPage = this.paginationData.current_page || 1;
      this.totalPages = this.paginationData.last_page || 0;
      this.totalItems = this.paginationData.total || 0;
      this.pageSize = this.paginationData.per_page || 0;

      const apiFrom = this.paginationData.from;
      const apiTo = this.paginationData.to;
      if (apiFrom != null && apiFrom > 0) {
        this.from = apiFrom;
        this.to = apiTo != null && apiTo > 0
          ? apiTo
          : Math.min(this.currentPage * this.pageSize, this.totalItems);
      } else if (this.totalItems > 0 && this.pageSize > 0) {
        this.from = (this.currentPage - 1) * this.pageSize + 1;
        this.to = Math.min(this.currentPage * this.pageSize, this.totalItems);
      } else {
        this.from = 0;
        this.to = 0;
      }
    }
  }

  onPageChange(page: number) {
    if (page >= 1 && page <= this.totalPages && page !== this.currentPage) {
      this.pageChange.emit(page);
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = [];
    const totalPages = this.totalPages;
    const currentPage = this.currentPage;

    if (totalPages <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Show first page
      pages.push(1);

      // Add ellipsis if current page is far from start
      if (currentPage > 4) {
        pages.push(-1); // -1 represents ellipsis
      }

      // Show pages around current
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) {
        pages.push(i);
      }

      // Add ellipsis if current page is far from end
      if (currentPage < totalPages - 2) {
        pages.push(-1); // -1 represents ellipsis
      }

      // Show last page
      pages.push(totalPages);
    }

    return pages;
  }

  getMin(a: number, b: number): number {
    return Math.min(a, b);
  }

  get shouldShowPagination(): boolean {
    return this.totalPages > 0 && (this.showInfo || (this.showControls && this.totalPages > 1));
  }
}

