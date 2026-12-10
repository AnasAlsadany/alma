import { Injectable, inject, signal, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DestroyRef } from '@angular/core';

import type { PolicyKind } from '../services/models/travel-policy-form.model';
import type {
  FlightScopeBlockApi,
  TravelPolicyServiceApi,
  TravelPolicyServiceType,
} from '../services/models/travel-policy-api.model';
import { TravelPolicyFacade } from '../services/state';
import {
  flightServiceHasExceptions,
  flightServiceHasGeoScope,
  flightServiceHasHaulScope,
  mapFlightExceptionsPresetFromApi,
  mapFlightScopePresetFromApi,
  mapTrainExceptionsPresetFromApi,
  mapTrainScopePresetFromApi,
  type FlightExceptionFormPreset,
  type FlightScopeKey as FlightPresetScopeKey,
  type FlightScopePreset,
  type NormalizedExceptionRoute,
  type TrainScopePreset,
} from '../services/utils';

export type FlightScopeKey = FlightPresetScopeKey;

@Injectable({ providedIn: 'root' })
export class AddTravelPolicyStateService {
  private readonly destroyRef = inject(DestroyRef);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);

  private readonly _params = signal<Record<string, string>>({});
  private readonly _isLTA = signal<boolean>(false);
  private readonly _lockedNavPaths = signal<ReadonlySet<string>>(new Set());

  readonly mode = computed<'create' | 'edit'>(() =>
    this._params()['id'] ? 'edit' : 'create',
  );
  readonly isCreate = computed(() => this.mode() === 'create');

  readonly isLTA = this._isLTA.asReadonly();
  readonly kind = computed<PolicyKind>(() => (this._isLTA() ? 'lta' : 'travel'));

  readonly policyDetail = this.travelPolicyFacade.policyDetail;
  readonly loadingDetail = this.travelPolicyFacade.loadingDetail;

  readonly lockedNavPaths = this._lockedNavPaths.asReadonly();

  readonly policyId = computed<number | null>(() => {
    const paramId = this._params()['id'];
    if (paramId) {
      const parsed = Number(paramId);
      return Number.isNaN(parsed) ? null : parsed;
    }

    return this.travelPolicyFacade.policyId();
  });

  setParams(params: Record<string, string>): void {
    this._params.set(params ?? {});
    if (params?.['id']) {
      this._lockedNavPaths.set(new Set());
    }
  }

  setIsLTA(value: boolean): void {
    this._isLTA.set(value);
  }

  loadDetail(id: string | undefined, _kind: PolicyKind): void {
    if (!id) {
      this.travelPolicyFacade.clearPolicyDetail();
      return;
    }

    const numericId = Number(id);
    if (Number.isNaN(numericId)) {
      this.travelPolicyFacade.clearPolicyDetail();
      return;
    }

    this.travelPolicyFacade
      .loadPolicyDetail(numericId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe();
  }

  clearDetail(): void {
    this.travelPolicyFacade.clearPolicyDetail();
  }

  resetCreateWizard(): void {
    this._lockedNavPaths.set(new Set());
    this.travelPolicyFacade.clearPolicyDetail();
    this.travelPolicyFacade.setPolicyId(null);
  }

  isSidebarSectionSelectable(sectionPath: string): boolean {
    if (this.mode() === 'edit') {
      return true;
    }

    const numericId = this.policyId();
    if (numericId === null) {
      return sectionPath === 'flights';
    }

    return !this.isNavPathLocked(sectionPath);
  }

  lockNavPath(path: string): void {
    this._lockedNavPaths.update((paths) => new Set([...paths, path]));
  }

  isNavPathLocked(path: string): boolean {
    return this._lockedNavPaths().has(path);
  }

  setPolicyId(id: number): void {
    this.travelPolicyFacade.setPolicyId(id);
  }

  getService(type: TravelPolicyServiceType): TravelPolicyServiceApi | undefined {
    return this.policyDetail()?.services.find((service) => service.service_type === type);
  }

  getFlightScopeBlock(scope: FlightScopeKey): FlightScopeBlockApi | undefined {
    return this.getService('flight')?.flight_scope_blocks?.find((block) => block.scope === scope);
  }

  getFlightScopePreset(scope: FlightScopeKey): FlightScopePreset | undefined {
    return mapFlightScopePresetFromApi(this.getService('flight'), scope);
  }

  getFlightExceptionPreset(): FlightExceptionFormPreset {
    return mapFlightExceptionsPresetFromApi(this.getService('flight'));
  }

  getFlightExceptionRoutes(): NormalizedExceptionRoute[] {
    return this.getFlightExceptionPreset().routes;
  }

  hasFlightExceptions(): boolean {
    return flightServiceHasExceptions(this.getService('flight'));
  }

  hasFlightHaulScope(): boolean {
    return flightServiceHasHaulScope(this.getService('flight'));
  }

  hasFlightGeoScope(): boolean {
    return flightServiceHasGeoScope(this.getService('flight'));
  }

  getTrainScopePreset(): TrainScopePreset | undefined {
    return mapTrainScopePresetFromApi(this.getService('train'));
  }

  getTrainExceptionPresets(): FlightExceptionFormPreset[] {
    return mapTrainExceptionsPresetFromApi(this.getService('train'));
  }
}
