import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormArray, FormBuilder, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import {
  createFlightSearchSegment,
} from './utils/flight-search-form.factory';
import { syncFlightSearchValidatorsForTripType } from './validators/flight-search-form.validators-sync.util';

@Injectable({ providedIn: 'root' })
export class FlightMultiCitySegmentsService {
  private readonly fb = inject(FormBuilder);
  private linkSubscriptions: Subscription[] = [];

  getSegments(form: FormGroup): FormArray {
    return form.get('segments') as FormArray;
  }

  initializeSegments(form: FormGroup): void {
    const segments = this.getSegments(form);
    if (segments.length === 0) {
      segments.push(createFlightSearchSegment(this.fb, null, null, ''));
    }
    this.setupSegmentConnections(form);
  }

  watchSearchTypeChanges(form: FormGroup, destroyRef: DestroyRef): void {
    form
      .get('search_type')
      ?.valueChanges.pipe(takeUntilDestroyed(destroyRef))
      .subscribe((searchType) => {
        if (searchType === 'multi_city') {
          this.resetSegmentsForMultiCity(form);
        }
        syncFlightSearchValidatorsForTripType(
          form,
          this.getSegments(form),
          searchType,
        );
      });
  }

  resetSegmentsForMultiCity(form: FormGroup): void {
    const segments = this.getSegments(form);
    while (segments.length > 0) {
      segments.removeAt(0);
    }
    segments.push(createFlightSearchSegment(this.fb, null, null, ''));
    this.setupSegmentConnections(form);
  }

  addCity(form: FormGroup): void {
    const segments = this.getSegments(form);
    segments.push(createFlightSearchSegment(this.fb, null, null, ''));
    if (form.get('search_type')?.value === 'multi_city') {
      syncFlightSearchValidatorsForTripType(form, segments, 'multi_city');
    }
    this.setupSegmentConnections(form);
  }

  removeCity(form: FormGroup, index: number): void {
    const segments = this.getSegments(form);
    if (index >= 0 && index < segments.length) {
      segments.removeAt(index);
      this.setupSegmentConnections(form);
    }
  }

  setupSegmentConnections(form: FormGroup): void {
    this.cleanupLinkSubscriptions();

    if (form.get('search_type')?.value !== 'multi_city') {
      return;
    }

    const segments = this.getSegments(form);

    if (segments.length > 0) {
      const mainToCityControl = form.get('to_city_id');
      const firstSegment = segments.at(0) as FormGroup;
      const firstSegmentFromCityControl = firstSegment.get('from_city_id');

      if (mainToCityControl && firstSegmentFromCityControl) {
        const mainToCityId = mainToCityControl.value;
        if (mainToCityId !== null && mainToCityId !== undefined) {
          firstSegmentFromCityControl.setValue(mainToCityId, { emitEvent: false });
        }

        const subscription = mainToCityControl.valueChanges.subscribe(
          (toCityId: number | null) => {
            if (toCityId !== null && toCityId !== undefined) {
              firstSegmentFromCityControl.setValue(toCityId, { emitEvent: false });
            }
          },
        );
        this.linkSubscriptions.push(subscription);
      }
    }

    for (let i = 0; i < segments.length - 1; i++) {
      const currentSegment = segments.at(i) as FormGroup;
      const nextSegment = segments.at(i + 1) as FormGroup;
      const toCityControl = currentSegment.get('to_city_id');
      const nextFromCityControl = nextSegment.get('from_city_id');

      if (toCityControl && nextFromCityControl) {
        const currentToCityId = toCityControl.value;
        if (currentToCityId !== null && currentToCityId !== undefined) {
          nextFromCityControl.setValue(currentToCityId, { emitEvent: false });
        }

        const subscription = toCityControl.valueChanges.subscribe(
          (toCityId: number | null) => {
            if (toCityId !== null && toCityId !== undefined) {
              nextFromCityControl.setValue(toCityId, { emitEvent: false });
            }
          },
        );
        this.linkSubscriptions.push(subscription);
      }
    }
  }

  disconnect(): void {
    this.cleanupLinkSubscriptions();
  }

  private cleanupLinkSubscriptions(): void {
    this.linkSubscriptions.forEach((sub) => sub.unsubscribe());
    this.linkSubscriptions = [];
  }
}
