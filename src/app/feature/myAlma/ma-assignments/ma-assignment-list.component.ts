import { Component, DestroyRef, OnInit, TemplateRef, ViewChild, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { InputTextComponent } from '../../../shared/components/inputs/input-text/input-text.component';
import { PageHeadComponent } from '../../../shared/components/page-head/page-head.component';
import {
  CustomTableComponent,
  TableAction,
  TableColumn,
} from '../../../shared/components/tables/custom-table/custom-table.component';
import { MaAssignmentService } from './ma-assignment.service';
import { ASSIGNMENT_COLUMNS, ASSIGNMENT_TABLE_CONFIG } from './ma-assignment.config';

@Component({
  selector: 'app-ma-assignment-list',
  standalone: true,
  imports: [
    FormsModule,
    TranslateModule,
    PageHeadComponent,
    CustomTableComponent,
    InputTextComponent,
    CustomBtnComponent,
  ],
  templateUrl: './ma-assignment-list.component.html',
  styleUrl: './ma-assignment-list.component.css',
})
export class MaAssignmentListComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly api = inject(MaAssignmentService);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  @ViewChild('employeeTemplate', { static: true })
  employeeTemplate!: TemplateRef<unknown>;

  @ViewChild('statusTemplate', { static: true })
  statusTemplate!: TemplateRef<unknown>;

  columns: TableColumn[] = ASSIGNMENT_COLUMNS;
  readonly config = ASSIGNMENT_TABLE_CONFIG;
  readonly rows = signal<Record<string, unknown>[]>([]);
  readonly loading = signal(true);
  readonly searchTerm = signal('');
  readonly filteredRows = computed(() => {
    const term = this.searchTerm().trim().toLowerCase();
    const rows = this.rows();
    if (!term) {
      return rows;
    }
    return rows.filter((row) =>
      [row['employee_name'], row['employee_email'], row['corporate_name'], row['status_label'], row['permissions_summary']]
        .some((value) => String(value ?? '').toLowerCase().includes(term)),
    );
  });

  readonly actions: TableAction[] = [
    {
      label: '',
      icon: 'edit',
      skipConfirmation: true,
      action: (row) => this.router.navigate(['/alma/ma-assignments/edit', row.id]),
    },
    {
      label: '',
      icon: 'delete',
      action: (row) => this.remove(Number(row.id)),
    },
  ];

  ngOnInit(): void {
    this.columns = ASSIGNMENT_COLUMNS.map((column) => {
      if (column.key === 'employee_name') {
        return { ...column, type: 'custom', customTemplate: this.employeeTemplate };
      }
      if (column.key === 'status_label') {
        return { ...column, type: 'custom', customTemplate: this.statusTemplate };
      }
      return column;
    });
    this.load();
  }

  onAdd(): void {
    this.router.navigate(['/alma/ma-assignments/add']);
  }

  onSearch(value: string): void {
    this.searchTerm.set(value ?? '');
  }

  private load(): void {
    this.loading.set(true);
    forkJoin({
      items: this.api.list(),
      staff: this.api.staffOptions(),
      corporates: this.api.corporateOptions(),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ items, staff, corporates }) => {
        const staffById = new Map(staff.map((option) => [option.value, option]));
        const corporateNames = new Map(corporates.map((option) => [option.value, option.label]));
        this.rows.set(items.map((item) => {
          const enabled = Object.values(item.permissions ?? {}).filter(Boolean).length;
          const total = Object.keys(item.permissions ?? {}).length;
          const staffOption = staffById.get(item.user_id);
          const employeeName = staffOption?.label || item.employee_name || `#${item.user_id}`;
          return {
            ...item,
            employee_name: employeeName,
            employee_email: staffOption?.email || item.employee_email || '',
            employee_initials: initials(employeeName),
            corporate_name: item.corporate?.name || corporateNames.get(item.corporate_admin_id) || `#${item.corporate_admin_id}`,
            permissions_summary: total ? `${enabled} / ${total}` : '—',
            status_label: item.is_active
              ? this.translate.instant('ACTIVE')
              : this.translate.instant('INACTIVE'),
          };
        }));
        this.loading.set(false);
      },
      error: (error) => {
        this.loading.set(false);
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.LOAD_FAILED'));
      },
    });
  }

  private remove(id: number): void {
    this.api.remove(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.toastr.success(this.translate.instant('DELEGATED.DELETED'));
        this.load();
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.SAVE_FAILED'));
      },
    });
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((part) => part && part !== '#');
  if (!parts.length) {
    return '—';
  }
  const letters = parts.length === 1
    ? parts[0].slice(0, 2)
    : `${parts[0][0]}${parts[parts.length - 1][0]}`;
  return letters.toUpperCase();
}
