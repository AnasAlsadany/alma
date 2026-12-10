import { Injectable, computed, signal, inject } from '@angular/core';
import { catchError, finalize, forkJoin, map, of, type Observable } from 'rxjs';
import type { Vendor } from '../models/vendor.model';
import { ContentControlApiService } from '../../services/content-control-api.service';
import {
  CONTENT_CONTROL_ALL_CATEGORY_ID,
  CONTENT_CONTROL_VENDOR_SERVICES_DEFAULT_PER_PAGE,
} from '../../constants/content-control-api.constants';
import type {
  CreateVendorServicePayload,
  VendorServiceApiItem,
  VendorServiceCard,
} from '../../models/content-control.models';
import { mapVendorServiceApiItemToCard } from '../../utils/vendor-service.mapper';

export type VendorStatusFilter = 'all' | 'active' | 'inactive';

/**
 * Centralized signals-based state for Content Control → Vendors.
 */
@Injectable({ providedIn: 'root' })
export class VendorsState {
  private readonly contentControlApi = inject(ContentControlApiService);

  /** Vendor list for corporate-details vendor filter (populated separately when needed). */
  readonly vendors = signal<Vendor[]>([]);
  readonly vendorServices = signal<VendorServiceCard[]>([]);
  readonly searchTerm = signal<string>('');
  readonly statusFilter = signal<VendorStatusFilter>('all');
  readonly loading = signal<boolean>(false);
  readonly loaded = signal<boolean>(false);
  readonly page = signal<number>(1);
  readonly contentCategoryId = signal<string>(CONTENT_CONTROL_ALL_CATEGORY_ID);

  readonly isEmpty = computed(
    () => this.loaded() && !this.loading() && this.vendorServices().length === 0,
  );

  readonly showVendorToolbar = computed(
    () => this.loaded() && this.vendorServices().length > 0,
  );

  ensureLoaded(): void {
    if (this.loaded()) return;
    this.loadVendorServices();
  }

  loadVendorServices(): void {
    const categoryId = this.contentCategoryId();
    const search = this.searchTerm().trim();
    const status = this.statusFilter();

    this.loading.set(true);

    this.contentControlApi
      .getVendorServices({
        page: this.page(),
        per_page: CONTENT_CONTROL_VENDOR_SERVICES_DEFAULT_PER_PAGE,
        ...(categoryId !== CONTENT_CONTROL_ALL_CATEGORY_ID ? { service_type: categoryId } : {}),
        ...(search ? { search } : {}),
        ...(status !== 'all' ? { status } : {}),
      })
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.loading.set(false);
          this.loaded.set(true);
        }),
      )
      .subscribe((response) => {
        const rows = (response?.data ?? []).map(mapVendorServiceApiItemToCard);
        this.vendorServices.set(rows);
      });
  }

  createVendorServices(
    vendorIds: number[],
    serviceType: string,
    isActive: boolean,
  ): Observable<VendorServiceApiItem[]> {
    const status: CreateVendorServicePayload['status'] = isActive ? 'active' : 'inactive';
    const requests = vendorIds.map((vendorId) =>
      this.contentControlApi.createVendorService({
        vendor_id: vendorId,
        service_type: serviceType,
        status,
      }),
    );

    return forkJoin(requests).pipe(
      map((responses) => responses.map((r) => r.data)),
      finalize(() => {
        this.page.set(1);
        this.loadVendorServices();
      }),
    );
  }

  deleteVendorService(id: string | number): Observable<void> {
    return this.contentControlApi.deleteVendorService(id).pipe(
      map(() => undefined),
      finalize(() => this.loadVendorServices()),
    );
  }

  updateVendorService(
    id: string | number,
    vendorId: number,
    serviceType: string,
    isActive: boolean,
  ): Observable<VendorServiceApiItem> {
    const status: CreateVendorServicePayload['status'] = isActive ? 'active' : 'inactive';

    return this.contentControlApi
      .updateVendorService(id, { vendor_id: vendorId, service_type: serviceType, status })
      .pipe(
        map((response) => response.data),
        finalize(() => this.loadVendorServices()),
      );
  }

  setSearchTerm(term: string): void {
    this.searchTerm.set(term);
    this.page.set(1);
    this.loadVendorServices();
  }

  setStatusFilter(filter: VendorStatusFilter): void {
    this.statusFilter.set(filter);
    this.page.set(1);
    this.loadVendorServices();
  }

  setContentCategoryId(categoryId: string): void {
    this.contentCategoryId.set(categoryId);
    this.page.set(1);
    this.loadVendorServices();
  }

}
