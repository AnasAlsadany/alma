import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Observable, catchError, map, of } from 'rxjs';
import { MarkupService } from '../services/markup.service';
import { toMarkupApiError, markupStatusMessage } from '../utils/markup-api-error.util';
import { toProfile, toRows } from '../utils/markup-rule.mapper';
import type {
  MarkupCorporate,
  MarkupOptions,
  MarkupProfile,
  MarkupRow,
  MarkupRuleDto,
  MarkupServiceOption,
  MarkupTabType,
  MarkupTableColumn,
  MarkupViewStatus,
} from '../models/markup.model';

export const SERVICE_TABS: MarkupTabType[] = [
  'FLIGHT', 'HOTEL', 'CAB', 'TRAIN', 'CRUISE', 'HOLIDAYS', 'VISA', 'INSURANCE', 'ESIM', 'EXCURSION',
];

export const MARKUP_TABS: MarkupTabType[] = [...SERVICE_TABS, 'CORPORATE'];

const FALLBACK_SERVICES: MarkupServiceOption[] = SERVICE_TABS.map((tab) => ({
  value: tab.toLowerCase(),
  label: tab,
  implemented: true,
}));

const TABLE_COLUMNS: Record<MarkupTabType, MarkupTableColumn[]> = {
  FLIGHT: [
    { key: 'tripType', label: 'TRIP_TYPE', sortable: true },
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'airlines', label: 'AIRLINES', sortable: true },
    { key: 'fairClass', label: 'FAIR_CLASS', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  HOTEL: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'city', label: 'CITY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  CAB: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  TRAIN: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'fairClass', label: 'FAIR_CLASS', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  CRUISE: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  HOLIDAYS: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'roomCategory', label: 'ROOM_CATEGORY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  INSURANCE: [
    { key: 'supplier', label: 'INSURANCE_TYPE', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  EXCURSION: [
    { key: 'city', label: 'CITY', sortable: true },
    { key: 'excursionType', label: 'EXCURSION_TYPE', sortable: true },
    { key: 'duration', label: 'DURATION', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  VISA: [
    { key: 'country', label: 'COUNTRY', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  ESIM: [
    { key: 'category', label: 'CATEGORY', sortable: true },
    { key: 'dataPlan', label: 'DATA_PLAN', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
  CORPORATE: [
    { key: 'supplier', label: 'SUPPLIER', sortable: true },
    { key: 'sector', label: 'SECTOR', sortable: true },
    { key: 'markup', label: 'MARK_UP', sortable: true },
  ],
};

export interface MarkupWriteResult {
  ok: boolean;
  message?: string;
}

@Injectable({ providedIn: 'root' })
export class MarkupState {
  private readonly markupService = inject(MarkupService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly _corporates = signal<MarkupCorporate[]>([]);
  private readonly _selectedCorporate = signal<MarkupCorporate | null>(null);
  private readonly _allProfiles = signal<MarkupProfile[]>([]);
  private readonly _selectedProfile = signal<MarkupProfile | null>(null);
  private readonly _options = signal<MarkupOptions | null>(null);
  private readonly _corporatesLoading = signal<boolean>(false);
  private readonly _activeTab = signal<MarkupTabType>('FLIGHT');
  private readonly _rules = signal<MarkupRuleDto[]>([]);
  private readonly _serviceImplemented = signal<boolean>(true);
  private readonly _viewStatus = signal<MarkupViewStatus>('idle');
  private readonly _errorMessage = signal<string | null>(null);

  private corporatesToken = 0;
  private profilesToken = 0;
  private rulesToken = 0;

  readonly corporates = this._corporates.asReadonly();
  readonly corporatesLoading = this._corporatesLoading.asReadonly();
  readonly selectedCorporate = this._selectedCorporate.asReadonly();
  readonly profiles = computed<MarkupProfile[]>(() => {
    const corporate = this._selectedCorporate();
    const all = this._allProfiles();
    return corporate ? all.filter((profile) => profile.corporateId === corporate.id) : all;
  });
  readonly selectedProfile = this._selectedProfile.asReadonly();
  readonly activeTab = this._activeTab.asReadonly();
  readonly options = this._options.asReadonly();
  readonly errorMessage = this._errorMessage.asReadonly();
  readonly rules = this._rules.asReadonly();

  readonly services = computed<MarkupServiceOption[]>(() => {
    const fromApi = this._options()?.services ?? [];
    const list = fromApi.length ? fromApi : FALLBACK_SERVICES;
    return list.filter((service) => service.value.toLowerCase() !== 'corporate');
  });

  readonly tabs = computed<MarkupTabType[]>(() => {
    const serviceTabs = this.services().map(
      (service) => service.value.toUpperCase() as MarkupTabType
    );
    return serviceTabs.length ? [...serviceTabs, 'CORPORATE'] : MARKUP_TABS;
  });

  readonly flightTripTypes = computed(() => this._options()?.flightTripTypes ?? []);
  readonly markupTypes = computed(() => this._options()?.markupTypes ?? []);
  readonly markupUnits = computed(() => this._options()?.markupUnits ?? []);

  readonly currentColumns = computed<MarkupTableColumn[]>(
    () => TABLE_COLUMNS[this._activeTab()] ?? TABLE_COLUMNS.CORPORATE
  );

  readonly rows = computed<MarkupRow[]>(() => toRows(this._rules()));

  readonly isLoading = computed(() => this._viewStatus() === 'loading');
  readonly isEmpty = computed(
    () => this._viewStatus() === 'empty' || (this._viewStatus() === 'success' && this.rows().length === 0)
  );
  readonly isError = computed(() => this._viewStatus() === 'error');
  readonly isServiceImplemented = computed(() => this._serviceImplemented());

  readonly canLoadService = computed(
    () => !!this._selectedProfile() && this._activeTab() !== 'CORPORATE'
  );

  serviceImplemented(slug: string): boolean {
    const service = this.services().find((item) => item.value.toLowerCase() === slug.toLowerCase());
    return service ? service.implemented !== false : true;
  }

  loadCorporates(search?: string): void {
    const token = ++this.corporatesToken;
    this._corporatesLoading.set(true);
    this.markupService
      .searchCorporates(search)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (corporates) => {
          if (token !== this.corporatesToken) {
            return;
          }
          this._corporatesLoading.set(false);
          this._corporates.set(corporates);
          if (!search?.trim() && !this._selectedCorporate() && corporates.length) {
            this.selectCorporate(corporates[0]);
          }
        },
        error: (error) => {
          if (token !== this.corporatesToken) {
            return;
          }
          this._corporatesLoading.set(false);
          this._corporates.set([]);
          const apiError = toMarkupApiError(error, 'Failed to load corporates');
          this._errorMessage.set(markupStatusMessage(apiError.status, apiError.message));
        },
      });
  }

  loadOptions(): void {
    if (this._options()) {
      return;
    }
    this.markupService
      .getOptions()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (options) => this._options.set(options),
        error: () => this._options.set(null),
      });
  }

  clearCorporate(): void {
    this._selectedCorporate.set(null);
    this._errorMessage.set(null);
  }

  selectCorporate(corporate: MarkupCorporate | null): void {
    this._selectedCorporate.set(corporate);
    this._selectedProfile.set(null);
    this._rules.set([]);
    this._viewStatus.set('idle');
    if (corporate) {
      this.loadProfiles();
    }
  }

  loadProfiles(): void {
    const token = ++this.profilesToken;
    this.markupService
      .getProfiles()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (profiles) => {
          if (token !== this.profilesToken) {
            return;
          }
          this._allProfiles.set(profiles);
          const current = this._selectedProfile();
          if (current) {
            const refreshed = profiles.find((profile) => profile.id === current.id);
            this._selectedProfile.set(refreshed ?? null);
            return;
          }
          const first = this.profiles()[0];
          if (first) {
            this.selectProfile(first);
          }
        },
        error: (error) => {
          if (token !== this.profilesToken) {
            return;
          }
          this._allProfiles.set([]);
          const apiError = toMarkupApiError(error, 'Failed to load markups');
          this._errorMessage.set(markupStatusMessage(apiError.status, apiError.message));
        },
      });
  }

  selectProfile(profile: MarkupProfile | null): void {
    this._selectedProfile.set(profile);
    this._errorMessage.set(null);
    if (profile) {
      this.loadServiceRules();
    } else {
      this._rules.set([]);
      this._viewStatus.set('idle');
    }
  }

  setActiveTab(tab: MarkupTabType): void {
    if (this._activeTab() === tab) {
      return;
    }
    this._activeTab.set(tab);
    this._rules.set([]);
    if (tab === 'CORPORATE') {
      this._serviceImplemented.set(false);
      this._viewStatus.set('idle');
      return;
    }
    this._serviceImplemented.set(true);
    if (this._selectedProfile()) {
      this.loadServiceRules();
    }
  }

  findRule(ruleId: string): MarkupRuleDto | undefined {
    return this._rules().find((rule) => String(rule.id) === ruleId);
  }

  loadProfileById(profileId: string, service: string): void {
    this._viewStatus.set('loading');
    this.markupService
      .getProfile(profileId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (dto) => {
          const profile = toProfile(dto);
          if (!profile.id) {
            profile.id = profileId;
          }
          this._selectedProfile.set(profile);
          this._activeTab.set(service.toUpperCase() as MarkupTabType);
          this.loadServiceRules();
        },
        error: (error) => {
          this._viewStatus.set('error');
          const apiError = toMarkupApiError(error, 'Failed to load the markup');
          this._errorMessage.set(markupStatusMessage(apiError.status, apiError.message));
        },
      });
  }

  loadServiceRules(): void {
    const profile = this._selectedProfile();
    const service = this._activeTab().toLowerCase();
    if (!profile || this._activeTab() === 'CORPORATE') {
      this._rules.set([]);
      this._viewStatus.set('idle');
      return;
    }

    const token = ++this.rulesToken;
    this._viewStatus.set('loading');
    this._errorMessage.set(null);

    this.markupService
      .getServiceRules(profile.id, service)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (result) => {
          if (token !== this.rulesToken) {
            return;
          }
          this._serviceImplemented.set(result.implemented !== false);
          const rules = result.rules ?? [];
          this._rules.set(rules);
          this._viewStatus.set(rules.length ? 'success' : 'empty');
        },
        error: (error) => {
          if (token !== this.rulesToken) {
            return;
          }
          this._rules.set([]);
          this._viewStatus.set('error');
          const apiError = toMarkupApiError(error, 'Failed to load rules');
          this._errorMessage.set(markupStatusMessage(apiError.status, apiError.message));
        },
      });
  }

  refresh(): void {
    if (this._selectedCorporate()) {
      this.loadProfiles();
    }
    if (this.canLoadService()) {
      this.loadServiceRules();
    }
  }

  deleteProfile(profile: MarkupProfile): Observable<MarkupWriteResult> {
    return this.markupService.deleteProfile(profile.id).pipe(
      map(() => {
        if (this._selectedProfile()?.id === profile.id) {
          this._selectedProfile.set(null);
          this._rules.set([]);
          this._viewStatus.set('idle');
        }
        const corporate = this._selectedCorporate();
        if (corporate) {
          this.loadProfiles();
        }
        return { ok: true } as MarkupWriteResult;
      }),
      catchError((error) => {
        const apiError = toMarkupApiError(error, 'Failed to delete markup');
        const message = markupStatusMessage(apiError.status, apiError.message);
        this._errorMessage.set(message);
        return of({ ok: false, message } as MarkupWriteResult);
      })
    );
  }

  deleteRule(ruleId: string): Observable<MarkupWriteResult> {
    const profile = this._selectedProfile();
    if (!profile || !ruleId) {
      return of({ ok: false, message: '' } as MarkupWriteResult);
    }
    return this.markupService.deleteRule(profile.id, ruleId).pipe(
      map(() => {
        this.refresh();
        return { ok: true } as MarkupWriteResult;
      }),
      catchError((error) => {
        const apiError = toMarkupApiError(error, 'Failed to delete rule');
        const message = markupStatusMessage(apiError.status, apiError.message);
        this._errorMessage.set(message);
        return of({ ok: false, message } as MarkupWriteResult);
      })
    );
  }

  clearError(): void {
    this._errorMessage.set(null);
  }
}
