import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { catchError, finalize } from 'rxjs';
import { ErrorHandlerService } from 'core/services/error-handler.service';
import { ContentControlApiService } from '../../../services/content-control-api.service';
import type { VendorServiceDetails } from '../../../models/content-control.models';
import { mapVendorServiceApiItemToDetails } from '../../../utils/vendor-service.mapper';
import type { VendorFormValue } from '../../models/vendor.model';
import { VendorsState } from '../../state/vendors.state';
import { VendorFormComponent } from '../../components/vendor-form/vendor-form.component';

@Component({
  selector: 'app-vendor-form-page',
  standalone: true,
  imports: [CommonModule, TranslateModule, VendorFormComponent],
  templateUrl: './vendor-form-page.component.html',
  styleUrl: './vendor-form-page.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VendorFormPageComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly state = inject(VendorsState);
  private readonly contentControlApi = inject(ContentControlApiService);
  private readonly errorHandler = inject(ErrorHandlerService);

  readonly vendorServiceId = signal<string>('');
  readonly vendorService = signal<VendorServiceDetails | null>(null);
  readonly loading = signal(false);
  readonly saving = signal(false);

  readonly isEditMode = computed(() => !!this.vendorServiceId());

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') ?? '';
    if (!id) return;

    this.vendorServiceId.set(id);
    this.loadVendorService(id);
  }

  private loadVendorService(id: string): void {
    this.loading.set(true);

    this.contentControlApi
      .getVendorServiceById(id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => this.errorHandler.handleError(error, 'vendor-service-details', false)),
        finalize(() => this.loading.set(false)),
      )
      .subscribe((response) => {
        if (!response?.data) {
          this.vendorService.set(null);
          return;
        }

        this.vendorService.set(mapVendorServiceApiItemToDetails(response.data));
      });
  }

  onCancel(): void {
    this.router.navigate(['..'], { relativeTo: this.route });
  }

  onSave(value: VendorFormValue): void {
    const vendorIds = value.vendorIds ?? [];
    if (vendorIds.length === 0 || this.saving()) return;

    if (this.isEditMode()) {
      this.saveEdit(value, Number(vendorIds[0]));
      return;
    }

    this.saveAdd(value, vendorIds);
  }

  private saveAdd(value: VendorFormValue, vendorIds: number[]): void {
    this.saving.set(true);

    this.state
      .createVendorServices(vendorIds, value.serviceType, value.isActive)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => this.errorHandler.handleError(error, 'create-vendor-service')),
        finalize(() => this.saving.set(false)),
      )
      .subscribe((created) => {
        if (!created?.length) return;
        this.router.navigate(['..'], { relativeTo: this.route });
      });
  }

  private saveEdit(value: VendorFormValue, vendorId: number): void {
    if (!vendorId) return;

    this.saving.set(true);

    this.state
      .updateVendorService(this.vendorServiceId(), vendorId, value.serviceType, value.isActive)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        catchError((error) => this.errorHandler.handleError(error, 'update-vendor-service')),
        finalize(() => this.saving.set(false)),
      )
      .subscribe((updated) => {
        if (!updated) return;
        this.router.navigate(['..'], { relativeTo: this.route });
      });
  }
}
