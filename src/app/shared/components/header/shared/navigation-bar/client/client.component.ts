import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef, signal, computed } from '@angular/core';
import { DropdownArrowComponent } from '../../../../../svg/dropdown-arrow/dropdown-arrow.component';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ClickOutsideDirective } from '../../../../../directives/click-outside.directive';
import { CabIconComponent } from "../../../../../svg/cab-icon/cab-icon.component";
import { TrainIconComponent } from "../../../../../svg/train-icon/train-icon.component";
import { CruiseIconComponent } from "../../../../../svg/cruise-icon/cruise-icon.component";
import { HolidaysIconComponent } from "../../../../../svg/holidays-icon/holidays-icon.component";
import { VisaIconComponent } from "../../../../../svg/visa-icon/visa-icon.component";
import { InsuranceIconComponent } from "../../../../../svg/insurance-icon/insurance-icon.component";
import { EsimIconComponent } from "../../../../../svg/esim-icon/esim-icon.component";
import { ExcursionIconComponent } from "../../../../../svg/excursion-icon/excursion-icon.component";
import { FlightIconComponent } from "../../../../../svg/flight-icon/flight-icon.component";
import { HotelIconComponent } from "../../../../../svg/hotel-icon/hotel-icon.component";
import { TranslateModule } from '@ngx-translate/core';
import { DropdownService } from '../../../../../../core/services/dropdown.service';
import { Subject, takeUntil } from 'rxjs';
import { ConsiergeIconComponent } from "shared/svg/consierge-icon/consierge-icon.component";
import { DelegatedAccessService } from '../../../../../../feature/delegated-access/delegated-access.service';
import { AuthService } from '../../../../../../feature/Auth/auth.service';

@Component({
  selector: 'app-client',
  standalone: true,
  imports: [CommonModule, DropdownArrowComponent, TranslateModule, RouterLink, RouterLinkActive, ClickOutsideDirective, CabIconComponent, TrainIconComponent, CruiseIconComponent, HolidaysIconComponent, VisaIconComponent, InsuranceIconComponent, EsimIconComponent, ExcursionIconComponent, FlightIconComponent, HotelIconComponent, ConsiergeIconComponent],
  templateUrl: './client.component.html',
  styleUrls: ['./client.component.css' , "../navigation-bar.component.css"],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientComponent implements OnInit, OnDestroy {
  openMenu = signal<string | null>(null);
  readonly canBeApprover = signal(false);
  readonly isTmcUser = signal(false);

  private destroy$ = new Subject<void>();

  // Method to check if menu is open - works with signal
  isMenuOpen(menuName: string): boolean {
    return this.openMenu() === menuName;
  }

  constructor(
    private dropdownService: DropdownService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    readonly delegated: DelegatedAccessService,
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.canBeApprover.set(user?.role === 'employee' && user.can_be_approver === true);
        this.isTmcUser.set((user?.employee_type ?? '').toLowerCase() === 'tmc' || this.delegated.isTmc());
        this.cdr.markForCheck();
      });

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

  toggleMenu(menuName: string): void {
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
