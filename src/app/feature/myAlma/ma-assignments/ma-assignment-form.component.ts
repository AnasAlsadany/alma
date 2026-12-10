import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ToastrService } from 'ngx-toastr';
import { Observable, forkJoin } from 'rxjs';
import { CustomBtnComponent } from '../../../shared/components/button/custom-btn/custom-btn.component';
import { SelectInputComponent, SelectOption } from '../../../shared/components/inputs/select-input/select-input.component';
import { PERMISSION_LABELS } from './ma-assignment.config';
import { AssignmentOption, AssignmentPayload, MaAssignmentService } from './ma-assignment.service';

@Component({
  selector: 'app-ma-assignment-form',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule, RouterLink, SelectInputComponent, CustomBtnComponent],
  templateUrl: './ma-assignment-form.component.html',
  styleUrl: './ma-assignment-form.component.css',
})
export class MaAssignmentFormComponent implements OnInit {
  private readonly destroyRef = inject(DestroyRef);
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(MaAssignmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toastr = inject(ToastrService);
  private readonly translate = inject(TranslateService);

  readonly staffOptions = signal<SelectOption[]>([]);
  readonly corporateOptions = signal<SelectOption[]>([]);
  readonly permissionOptions = signal<SelectOption[]>([]);
  readonly permissionKeys = signal<string[]>([]);
  readonly saving = signal(false);
  assignmentId: number | null = null;
  private savedUserId: number | null = null;
  private savedCorporateId: number | null = null;
  private savedCorporateName = '';
  private hydrating = false;

  readonly form = this.fb.group({
    user_id: [null as number | null, Validators.required],
    corporate_admin_ids: [[] as number[], Validators.required],
    is_active: [true],
    permission_keys: [[] as string[]],
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.assignmentId = Number.isFinite(id) && id > 0 ? id : null;

    this.form.controls.user_id.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((userId) => {
        if (this.hydrating) {
          return;
        }
        this.form.controls.corporate_admin_ids.setValue([]);
        this.loadCorporates(userId);
      });

    forkJoin({
      catalog: this.api.permissionCatalog(),
      staff: this.api.staffOptions(),
    }).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: ({ catalog, staff }) => {
        this.permissionKeys.set(catalog.keys);
        this.permissionOptions.set(catalog.keys.map((key) => ({
          value: key,
          label: this.permissionLabel(key),
        })));
        if (!this.assignmentId) {
          this.form.controls.permission_keys.setValue(
            catalog.keys.filter((key) => catalog.defaultMatrix[key] === true),
          );
        }
        this.staffOptions.set(staff);
        if (this.assignmentId) {
          this.loadAssignment(this.assignmentId);
        }
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.LOAD_FAILED'));
      },
    });
  }

  permissionLabel(key: string): string {
    const translationKey = PERMISSION_LABELS[key];
    return translationKey ? this.translate.instant(translationKey) : key;
  }

  cancel(): void {
    this.router.navigate(['/alma/ma-assignments']);
  }

  submit(): void {
    if (this.form.invalid || this.saving()) {
      this.form.markAllAsTouched();
      return;
    }
    const value = this.form.getRawValue();
    const userId = Number(value.user_id);
    const companyIds = selectedCompanyIds(value.corporate_admin_ids);
    const permissions = this.permissionRecord(value.permission_keys);
    const isActive = !!value.is_active;
    if (!companyIds.length) {
      this.form.controls.corporate_admin_ids.setErrors({ required: true });
      this.form.markAllAsTouched();
      return;
    }
    this.saving.set(true);
    const request = this.assignmentId
      ? this.saveExisting(userId, companyIds, isActive, permissions)
      : forkJoin(companyIds.map((corporateAdminId) => this.api.create({
          user_id: userId,
          corporate_admin_id: corporateAdminId,
          is_active: isActive,
          permissions,
        })));

    request.pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: () => {
        this.saving.set(false);
        this.toastr.success(this.translate.instant('DELEGATED.SAVED'));
        this.router.navigate(['/alma/ma-assignments']);
      },
      error: (error) => {
        this.saving.set(false);
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.SAVE_FAILED'));
      },
    });
  }

  private loadAssignment(id: number): void {
    this.api.get(id).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (assignment) => {
        if (!assignment) {
          return;
        }
        this.savedUserId = assignment.user_id;
        this.savedCorporateId = assignment.corporate_admin_id;
        this.savedCorporateName = assignment.corporate?.name || '';
        this.hydrating = true;
        this.form.patchValue({
          user_id: assignment.user_id,
          corporate_admin_ids: [assignment.corporate_admin_id],
          is_active: assignment.is_active,
          permission_keys: this.permissionKeys().filter((key) => assignment.permissions[key] === true),
        });
        this.loadCorporates(assignment.user_id, true);
      },
      error: (error) => {
        this.toastr.error(error?.error?.message || this.translate.instant('DELEGATED.LOAD_FAILED'));
      },
    });
  }

  private loadCorporates(employeeId: number | null, keepSelection = false): void {
    if (!employeeId) {
      this.corporateOptions.set([]);
      this.hydrating = false;
      return;
    }
    this.api.corporateOptions(employeeId).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (options) => {
        this.corporateOptions.set(keepSelection ? this.withSavedCompany(options) : options);
        this.hydrating = false;
      },
      error: () => {
        this.corporateOptions.set(keepSelection ? this.withSavedCompany([]) : []);
        this.hydrating = false;
      },
    });
  }

  private saveExisting(
    userId: number,
    companyIds: number[],
    isActive: boolean,
    permissions: Record<string, boolean>,
  ): Observable<unknown> {
    const requests: Observable<unknown>[] = [];
    const originalKept = this.savedCorporateId != null && companyIds.includes(this.savedCorporateId);
    const extraIds = companyIds.filter((id) => id !== this.savedCorporateId);
    const base = { is_active: isActive, permissions };

    if (originalKept) {
      const updatePayload: Omit<AssignmentPayload, 'user_id' | 'corporate_admin_id'> & Partial<AssignmentPayload> = { ...base };
      if (userId !== this.savedUserId) {
        updatePayload.user_id = userId;
      }
      requests.push(this.api.update(this.assignmentId!, updatePayload));
      extraIds.forEach((corporateAdminId) => {
        requests.push(this.api.create({ ...base, user_id: userId, corporate_admin_id: corporateAdminId }));
      });
    } else {
      const [nextCompanyId, ...rest] = companyIds;
      const updatePayload: Omit<AssignmentPayload, 'user_id' | 'corporate_admin_id'> & Partial<AssignmentPayload> = {
        ...base,
        corporate_admin_id: nextCompanyId,
      };
      if (userId !== this.savedUserId) {
        updatePayload.user_id = userId;
      }
      requests.push(this.api.update(this.assignmentId!, updatePayload));
      rest.forEach((corporateAdminId) => {
        requests.push(this.api.create({ ...base, user_id: userId, corporate_admin_id: corporateAdminId }));
      });
    }

    return forkJoin(requests);
  }

  private permissionRecord(selected: string[] | null): Record<string, boolean> {
    const chosen = new Set((selected ?? []).map(String));
    return Object.fromEntries(this.permissionKeys().map((key) => [key, chosen.has(key)]));
  }

  private withSavedCompany(options: AssignmentOption[]): AssignmentOption[] {
    if (!this.savedCorporateId || options.some((option) => option.value === this.savedCorporateId)) {
      return options;
    }
    return [
      { value: this.savedCorporateId, label: this.savedCorporateName || `#${this.savedCorporateId}` },
      ...options,
    ];
  }
}

function selectedCompanyIds(value: unknown): number[] {
  const list = Array.isArray(value) ? value : [];
  return [...new Set(list.map((id) => Number(id)).filter((id) => Number.isFinite(id) && id > 0))];
}
