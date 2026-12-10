import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  input,
  output,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, finalize } from 'rxjs';
import { ErrorHandlerService } from 'core/services/error-handler.service';
import { ToastNotificationService } from 'shared/services/toast-notification.service';
import { ContentControlApiService } from '../../../services/content-control-api.service';
import { SelectInputComponent } from 'shared/components/inputs/select-input/select-input.component';
import type { SelectOption } from 'shared/components/inputs/select-input/select-input.component';

@Component({
  selector: 'app-assign-vendor-drawer',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    SelectInputComponent,
  ],
  templateUrl: './assign-vendor-drawer.component.html',
  styleUrl: './assign-vendor-drawer.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignVendorDrawerComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly destroyRef = inject(DestroyRef);
  private readonly contentControlApi = inject(ContentControlApiService);
  private readonly errorHandler = inject(ErrorHandlerService);
  private readonly toastService = inject(ToastNotificationService);

  readonly corporateAdminId = input.required<string | number>();
  readonly corporateName = input<string>('');

  readonly cancel = output<void>();
  readonly assigned = output<void>();

  readonly vendorOptions = signal<SelectOption[]>([]);
  readonly submitting = signal(false);

  form!: FormGroup;

  ngOnInit(): void {
    this.form = this.fb.group({
      vendorId: ['', Validators.required],
    });
    this.loadVendorOptions();
  }

  private loadVendorOptions(): void {
    this.contentControlApi
      .getVendorServicesForSelect()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => this.errorHandler.handleError(error, 'vendor-services-select', false)),
      )
      .subscribe((response) => {
        const vendors = response?.data ?? [];
        this.vendorOptions.set(
          vendors.map((vendor) => ({
            value: vendor.id,
            label: vendor.name,
          })),
        );
      });
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onAssign(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const vendorId = Number(this.form.value.vendorId);
    const corporateAdminId = Number(this.corporateAdminId());

    if (!vendorId || !corporateAdminId) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    this.contentControlApi
      .assignCorporateVendorServices({
        corporate_admin_id: corporateAdminId,
        vendor_service_ids: [vendorId],
      })
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => this.errorHandler.handleError(error, 'assign-corporate-vendor-services')),
        finalize(() => this.submitting.set(false)),
      )
      .subscribe((response) => {
        if (!response?.success) return;
        this.toastService.success({ messageKey: 'CORPORAT.ASSIGN_VENDOR_SUCCESS' });
        this.assigned.emit();
      });
  }
}
