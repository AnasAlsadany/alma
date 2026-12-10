import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, inject, signal } from '@angular/core';
import { DropdownArrowComponent } from '../../../../../svg/dropdown-arrow/dropdown-arrow.component';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ClickOutsideDirective } from '../../../../../directives/click-outside.directive';
import { TranslateModule } from '@ngx-translate/core';
import { DropdownService } from '../../../../../../core/services/dropdown.service';
import { DelegatedAccessService } from '../../../../../../feature/delegated-access/delegated-access.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-corporate',
  standalone: true,
  imports: [CommonModule, DropdownArrowComponent, TranslateModule, RouterLink, RouterLinkActive, ClickOutsideDirective],
  templateUrl: './corporate.component.html',
  styleUrls: ['./corporate.component.css' , "../navigation-bar.component.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CorporateComponent implements OnInit, OnDestroy {
  openMenu = signal<string | null>(null);
  readonly delegated = inject(DelegatedAccessService);

  private destroy$ = new Subject<void>();

  locked(permission: string | null): boolean {
    return this.delegated.pageLocked(permission);
  }

  supportLocked(): boolean {
    return this.locked('concierge.manage');
  }

  supportContactLocked(): boolean {
    return this.supportLocked() || this.delegated.managesCorporate();
  }

  // Method to check if menu is open - works with signal
  isMenuOpen(menuName: string): boolean {
    return this.openMenu() === menuName;
  }

  constructor(
    private dropdownService: DropdownService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Subscribe to navigation dropdown changes from service
    this.dropdownService.navigationDropdown$
      .pipe(takeUntil(this.destroy$))
      .subscribe((menuName) => {
        this.openMenu.set(menuName);
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  toggleMenu(menuName: string, permission?: string | null): void {
    if (menuName === 'support' && this.supportLocked()) {
      return;
    }
    if (permission !== undefined && this.locked(permission)) {
      return;
    }
    const currentMenu = this.openMenu();
    const newMenu = currentMenu === menuName ? null : menuName;
    this.openMenu.set(newMenu);
    this.dropdownService.setNavigationDropdownOpen(newMenu);
    this.cdr.markForCheck();
  }

  closeDropdown(): void {
    this.openMenu.set(null);
    this.dropdownService.setNavigationDropdownOpen(null);
    this.cdr.markForCheck();
  }

  onNavigationClick(): void {
    // Close profile dropdown when any navigation item is clicked
    this.dropdownService.closeProfileDropdown();
  }
}
