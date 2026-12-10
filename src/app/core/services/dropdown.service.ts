import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DropdownService {
  private profileDropdownOpen = new BehaviorSubject<boolean>(false);
  private navigationDropdownOpen = new BehaviorSubject<string | null>(null);

  // Profile dropdown state
  profileDropdown$ = this.profileDropdownOpen.asObservable();

  setProfileDropdownOpen(isOpen: boolean): void {
    this.profileDropdownOpen.next(isOpen);
  }

  closeProfileDropdown(): void {
    this.profileDropdownOpen.next(false);
  }

  // Navigation dropdown state
  navigationDropdown$ = this.navigationDropdownOpen.asObservable();

  setNavigationDropdownOpen(menuName: string | null): void {
    this.navigationDropdownOpen.next(menuName);
  }

  closeNavigationDropdown(): void {
    this.navigationDropdownOpen.next(null);
  }

  // Close all dropdowns
  closeAllDropdowns(): void {
    this.profileDropdownOpen.next(false);
    this.navigationDropdownOpen.next(null);
  }
}
