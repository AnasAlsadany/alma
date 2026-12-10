import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

import { AddTravelPolicyStateService } from '../add-travel-policy-layout/add-travel-policy-state.service';

@Injectable({ providedIn: 'root' })
export class TravelPolicyRouterService {
  private readonly router = inject(Router);
  private readonly addPolicyState = inject(AddTravelPolicyStateService);

  private readonly base: readonly string[] = ['/corporate', 'travel-policy'];

  goToList(): void {
    this.router.navigate([...this.base]);
  }

  goToCorporateConfig(): void {
    this.router.navigate([...this.base, 'corp-config']);
  }

  goToCreateTravel(): void {
    this.addPolicyState.resetCreateWizard();
    this.router.navigate([...this.base, 'create-travel-policy']);
  }

  goToCreateTravelSection(section: string): void {
    this.router.navigate([...this.base, 'create-travel-policy', section]);
  }

  goToEditTravel(id: string, section?: string): void {
    const path =
      section && section.length > 0
        ? [...this.base, 'edit-travel-policy', id, section]
        : [...this.base, 'edit-travel-policy', id];
    this.router.navigate(path);
  }

  goToCreateLta(): void {
    this.addPolicyState.resetCreateWizard();
    this.router.navigate([...this.base, 'create-lta-policy']);
  }

  goToEditLta(id: string, section?: string): void {
    const path =
      section && section.length > 0
        ? [...this.base, 'edit-lta-policy', id, section]
        : [...this.base, 'edit-lta-policy', id];
    this.router.navigate(path);
  }
}
