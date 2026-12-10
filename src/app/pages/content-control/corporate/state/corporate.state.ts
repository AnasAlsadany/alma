import { Injectable, computed, signal, inject } from '@angular/core';
import { catchError, finalize, of } from 'rxjs';
import type { Corporate } from '../models/corporate.model';
import { CorporateService } from '../services/corporate.service';
import { ContentControlApiService } from '../../services/content-control-api.service';
import { mapCorporateApiItemToCorporate } from '../../utils/corporate.mapper';

export type CorporateStatusFilter = 'all' | 'active' | 'inactive';

@Injectable({ providedIn: 'root' })
export class CorporateState {
  private readonly service = inject(CorporateService);
  private readonly contentControlApi = inject(ContentControlApiService);

  readonly corporates = signal<Corporate[]>([]);
  readonly loading = signal<boolean>(false);
  readonly loaded = signal<boolean>(false);
  readonly searchTerm = signal<string>('');
  readonly statusFilter = signal<CorporateStatusFilter>('all');
  readonly countryFilter = signal<string>('all');

  readonly filteredCorporates = computed(() => {
    let list = this.corporates();
    const search = this.searchTerm().trim().toLowerCase();
    const country = this.countryFilter();

    if (country !== 'all') {
      list = list.filter((c) => c.country === country);
    }

    if (search) {
      list = list.filter(
        (c) =>
          c.name.toLowerCase().includes(search) ||
          (c.companyName?.toLowerCase().includes(search) ?? false) ||
          (c.email?.toLowerCase().includes(search) ?? false) ||
          (c.location?.toLowerCase().includes(search) ?? false),
      );
    }

    return list;
  });

  readonly isEmpty = computed(
    () => this.loaded() && !this.loading() && this.corporates().length === 0,
  );

  ensureLoaded(): void {
    if (this.loaded()) return;
    this.loadCorporates();
  }

  loadCorporates(): void {
    if (this.loading()) return;

    this.loading.set(true);

    this.contentControlApi
      .getCorporates({ status: this.statusFilter() })
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.loading.set(false);
          this.loaded.set(true);
        }),
      )
      .subscribe((response) => {
        const rows = (response?.data ?? []).map(mapCorporateApiItemToCorporate);
        this.corporates.set(rows);
      });
  }

  getCorporateById(id: string): Corporate | undefined {
    return this.corporates().find((c) => c.id === id) ?? this.service.getCorporateById(id);
  }

  setSearchTerm(term: string): void {
    this.searchTerm.set(term);
  }

  setStatusFilter(filter: CorporateStatusFilter): void {
    if (this.statusFilter() === filter) return;
    this.statusFilter.set(filter);
    this.loadCorporates();
  }

  setCountryFilter(country: string): void {
    this.countryFilter.set(country);
  }
}
