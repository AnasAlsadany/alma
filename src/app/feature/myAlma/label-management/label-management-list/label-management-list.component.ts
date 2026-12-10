import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { LabelService } from '../services/label.service';
import { Label } from '../models/label.model';
import {
  LABEL_TABLE_COLUMNS,
  LABEL_TABLE_CONFIG,
  PAGE_SIZE_OPTIONS,
} from '../config/label.config';

import {
  CustomTableComponent,
  TableAction,
} from '../../../../shared/components/tables/custom-table/custom-table.component';
import {
  PaginationComponent,
  PaginationData,
} from '../../../../shared/components/pagination';
import { InputTextComponent } from '../../../../shared/components/inputs/input-text/input-text.component';
import { SelectInputComponent } from '../../../../shared/components/inputs/select-input/select-input.component';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';

@Component({
  selector: 'app-label-management-list',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    CustomTableComponent,
    PaginationComponent,
    InputTextComponent,
    SelectInputComponent,
    PageHeadComponent,
  ],
  templateUrl: './label-management-list.component.html',
  styleUrl: './label-management-list.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LabelManagementListComponent {
  private readonly router = inject(Router);
  private readonly svc = inject(LabelService);
  private readonly destroyRef = inject(DestroyRef);

  readonly columns = LABEL_TABLE_COLUMNS;
  readonly config = LABEL_TABLE_CONFIG;
  readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  readonly searchTerm = signal('');
  readonly pageSize = signal(10);

  readonly page = this.svc.page;

  readonly data = computed<Label[]>(() => this.page().items);

  readonly paginationData = computed<PaginationData>(() => {
    const p = this.page();
    return {
      current_page: this.svc.filter().page,
      last_page: p.lastPage,
      per_page: this.svc.filter().pageSize,
      total: p.total,
      from: p.from,
      to: p.to,
    };
  });

  readonly showPagination = computed(
    () => this.page().lastPage > 1 || this.page().total > this.pageSize(),
  );

  readonly actions: TableAction[] = [
    {
      label: '',
      icon: 'edit',
      action: (row: Label) => this.onEdit(row),
      skipConfirmation: true,
    },
    {
      label: '',
      icon: 'delete',
      action: (row: Label) => this.onDelete(row),
      skipConfirmation: false,
    },
  ];

  private readonly searchInput$ = new Subject<string>();

  constructor() {
    this.searchInput$
      .pipe(
        debounceTime(400),
        distinctUntilChanged(),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((term) => this.svc.setSearch(term));
  }

  onSearchChange(val: string): void {
    this.searchTerm.set(val ?? '');
    this.searchInput$.next(val ?? '');
  }

  onPageSizeChange(val: unknown): void {
    const size = Number(val);
    this.pageSize.set(size);
    this.svc.setPageSize(size);
  }

  onPageChange(page: number): void {
    this.svc.setPage(page);
  }

  onAddLabel(): void {
    this.router.navigate(['/alma/label-management/add']);
  }

  onEdit(row: Label): void {
    this.router.navigate(['/alma/label-management/edit', row.id]);
  }

  onDelete(row: Label): void {
    this.svc.delete(row.id);
  }
}
