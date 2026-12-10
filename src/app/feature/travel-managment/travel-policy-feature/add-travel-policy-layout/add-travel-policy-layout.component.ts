import { Component, inject, signal, computed, DestroyRef, effect } from '@angular/core';
import { RouterOutlet, ActivatedRoute, Data } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { of } from 'rxjs';

import { SidebarTravelPolicyComponent } from './components';
import { AddTravelPolicyStateService } from './add-travel-policy-state.service';
import { TravelPolicyFacade } from '../services/state';

@Component({
  selector: 'app-add-travel-policy-layout',
  standalone: true,
  imports: [RouterOutlet, TranslateModule, SidebarTravelPolicyComponent],
  templateUrl: './add-travel-policy-layout.component.html',
  styleUrl: './add-travel-policy-layout.component.css',
})
export class AddTravelPolicyLayoutComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly state = inject(AddTravelPolicyStateService);
  private readonly travelPolicyFacade = inject(TravelPolicyFacade);

  private readonly latestParams = signal<Record<string, string>>({});

  readonly mode = computed<'create' | 'edit'>(() =>
    this.latestParams()['id'] ? 'edit' : 'create'
  );

  readonly policyId = computed<string | undefined>(() => this.latestParams()['id'] ?? undefined);

  readonly titleKey = computed<string>(() => {
    const isEdit = this.mode() === 'edit';
    const isLTA = this.state.isLTA();
    if (isEdit && isLTA) {
      return 'ADD_TRAVEL_POLICY_LAYOUT.EDIT_LTA_POLICY_TITLE';
    }
    if (isEdit) {
      return 'ADD_TRAVEL_POLICY_LAYOUT.EDIT_TRAVEL_POLICY_TITLE';
    }
    if (isLTA) {
      return 'ADD_TRAVEL_POLICY_LAYOUT.ADD_LTA_POLICY_TITLE';
    }
    return 'ADD_TRAVEL_POLICY_LAYOUT.ADD_TRAVEL_POLICY_TITLE';
  });

  /** Policy name for the edit title. Falls back to the list item when detail is still loading. */
  readonly policyName = computed<string>(() => {
    const detailName = this.state.policyDetail()?.name?.trim();
    if (detailName) {
      return detailName;
    }

    const id = Number(this.policyId());
    if (!Number.isFinite(id)) {
      return '';
    }

    return [...this.travelPolicyFacade.travelPolicies(), ...this.travelPolicyFacade.ltaPolicies()]
      .find((policy) => policy.id === id)
      ?.name?.trim() ?? '';
  });

  readonly showNameSuffix = computed<boolean>(
    () => this.mode() === 'edit' && !this.state.isLTA() && !!this.policyName()
  );

  constructor() {
    const parentParams$ = this.route.parent?.params ?? of({});
    parentParams$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const p = params as Record<string, string>;
      this.latestParams.set(p);
      this.state.setParams(p);
    });

    const parentData$ = this.route.parent?.data ?? of<Data>({});
    parentData$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((data) => {
      this.state.setIsLTA(Boolean((data as { isLTA?: boolean }).isLTA));
    });

    effect(() => {
      const id = this.policyId();
      const kind = this.state.kind();
      if (this.mode() === 'edit' && id) {
        this.state.loadDetail(id, kind);
      } else {
        this.state.clearDetail();
      }
    });
  }
}
