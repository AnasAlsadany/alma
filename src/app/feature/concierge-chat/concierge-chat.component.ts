import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  TemplateRef,
  ViewChild,
  computed,
  inject,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { PageHeadComponent } from '../../shared/components/page-head/page-head.component';
import {
  CustomTableComponent,
  TableColumn,
  TableAction,
  TableConfig,
} from '../../shared/components/tables/custom-table/custom-table.component';
import {
  SelectInputComponent,
  SelectValue,
} from '../../shared/components/inputs/select-input/select-input.component';
import { NoCorporateCodeComponent } from '../../shared/svg/no-corporate-code/no-corporate-code.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { AuthService } from '../Auth/auth.service';
import { DelegatedAccessService } from '../delegated-access/delegated-access.service';
import { ConciergeQueueStatusPillComponent } from './components/concierge-queue-status-pill/concierge-queue-status-pill.component';
import { ConciergeListFacade } from './services/store/facade/concierge-list.facade';
import { ConciergeMetaFacade } from './services/store/facade/concierge-meta.facade';
import type { ConciergeRequest } from './services/models/concierge-api.model';

@Component({
  selector: 'app-concierge-chat',
  imports: [
    CommonModule,
    FormsModule,
    PageHeadComponent,
    TranslateModule,
    CustomTableComponent,
    SelectInputComponent,
    PaginationComponent,
    ConciergeQueueStatusPillComponent,
  ],
  providers: [DatePipe],
  templateUrl: './concierge-chat.component.html',
  styleUrl: './concierge-chat.component.css',
})
export class ConciergeChatComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('statusTemplate') statusTemplate!: TemplateRef<unknown>;

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly delegated = inject(DelegatedAccessService);
  private readonly listFacade = inject(ConciergeListFacade);
  private readonly metaFacade = inject(ConciergeMetaFacade);
  private readonly datePipe = inject(DatePipe);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly items = this.listFacade.items;
  readonly pagination = this.listFacade.pagination;
  readonly loading = this.listFacade.loading;
  readonly serviceTypeOptions = this.metaFacade.serviceTypeOptions;
  readonly statusOptions = this.metaFacade.statusOptions;

  readonly noData = computed(() => !this.loading() && this.items().length === 0);
  readonly paginationData = computed(() => {
    const page = this.pagination();
    if (!page) {
      return {
        current_page: 1,
        last_page: 1,
        per_page: this.entriesPerPage,
        total: 0,
        from: 0,
        to: 0,
      };
    }

    const currentPage = page.current_page || 1;
    const perPage = page.per_page || this.entriesPerPage;
    const total = page.total || 0;
    const from = page.from && page.from > 0
      ? page.from
      : total > 0
        ? (currentPage - 1) * perPage + 1
        : 0;
    const to = page.to && page.to > 0
      ? page.to
      : total > 0
        ? Math.min(currentPage * perPage, total)
        : 0;

    return {
      ...page,
      current_page: currentPage,
      per_page: perPage,
      total,
      from,
      to,
    };
  });

  NoDataFoundComponent = NoCorporateCodeComponent;
  searchTerm = '';
  selectedServiceType = '';
  selectedStatus = '';
  externalFilterValues: Record<string, string> = {};
  entriesDropdownOpen = false;
  entriesPerPage = 15;
  entriesOptions = [
    { label: '5', value: 5 },
    { label: '10', value: 10 },
    { label: '15', value: 15 },
  ];

  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig = {
    showSearch: false,
    showPagination: false,
    showBulkActions: false,
    showPageSizeSelector: false,
    pageSize: 15,
    showRowSelection: false,
    showColumnFilters: false,
  };

  ngOnInit(): void {
    this.initializeActions();
    this.metaFacade.loadMeta();
    this.listFacade.load();
    this.listFacade.startRealtime();
  }

  ngAfterViewInit(): void {
    this.initializeColumns();
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.listFacade.stopRealtime();
  }

  initializeColumns(): void {
    this.columns = [
      { key: 'id', label: 'REQUEST_ID', sortable: true },
      { key: 'corporate.name', label: 'CORPORATE_NAME', sortable: true },
      {
        key: 'created_at',
        label: 'REQUEST_DATE',
        sortable: true,
        formatter: (value: string) => this.datePipe.transform(value, 'dd/MM/yyyy') || '-',
      },
      {
        key: 'trip_start_date',
        label: 'TRIP_START_DATE',
        sortable: true,
        formatter: (value: string) => this.datePipe.transform(value, 'dd/MM/yyyy') || '-',
      },
      { key: 'trip_mode', label: 'REQUEST_TYPE', sortable: true },
      { key: 'service_type', label: 'CATEGORY', sortable: true },
      {
        key: 'survey_rating',
        label: 'SURVEY_RATING',
        sortable: true,
        formatter: (value: number | null) =>
          value !== null && value !== undefined ? String(value) : '-',
      },
      {
        key: 'display_status',
        label: 'STATUS',
        sortable: true,
        customTemplate: this.statusTemplate,
      },
    ];
  }

  initializeActions(): void {
    this.actions = [{ icon: 'view', label: '', action: (row: ConciergeRequest) => this.onView(row) }];
  }

  onView(row: ConciergeRequest): void {
    const role = this.authService.getCurrentUser()?.role;
    if (role === 'corporate_admin' || this.delegated.managesCorporate()) {
      this.router.navigate(['/corporate/concierge-chat-details', row.id]);
    } else if (role === 'employee') {
      this.router.navigate(['/staff/concierge-chat-details', row.id]);
    } else {
      this.router.navigate(['/alma/concierge-chat-details', row.id]);
    }
  }

  onSearch(): void {
    this.listFacade.search(this.searchTerm);
  }

  onServiceTypeChange(value: SelectValue): void {
    const next = value == null || Array.isArray(value) ? '' : String(value);
    this.selectedServiceType = next;
    this.externalFilterValues['service_type'] = next;
    this.listFacade.setFilter('service_type', next);
  }

  onStatusChange(value: SelectValue): void {
    const next = value == null || Array.isArray(value) ? '' : String(value);
    this.selectedStatus = next;
    this.externalFilterValues['status'] = next;
    this.listFacade.setFilter('status', next);
  }

  onPageChange(page: number): void {
    this.listFacade.setPage(page);
  }

  toggleEntriesDropdown(): void {
    this.entriesDropdownOpen = !this.entriesDropdownOpen;
  }

  selectEntriesOption(value: number): void {
    this.entriesPerPage = value;
    this.entriesDropdownOpen = false;
    this.listFacade.setPerPage(value);
  }
}
