import { Component, OnInit, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminHeaderComponent } from './admin-header/admin-header.component';
import { CorporateHeaderComponent } from './corporate-header/corporate-header.component';
import { StaffHeaderComponent } from './staff-header/staff-header.component';
import { AuthService } from '../../../feature/Auth/auth.service';
import { DelegatedAccessService } from '../../../feature/delegated-access/delegated-access.service';
import { IUser } from '../../../config/auth-config.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    AdminHeaderComponent,
    CorporateHeaderComponent,
    StaffHeaderComponent,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit {
  currentUser = signal<IUser | null>(null);

  private readonly delegated = inject(DelegatedAccessService);

  // Computed signals for role checks - avoid calling getCurrentUser() multiple times
  isAdmin = computed(() => this.currentUser()?.role === 'super_admin');
  isCorporate = computed(() => this.currentUser()?.role === 'corporate_admin' || this.delegated.managesCorporate());
  isStaff = computed(() => this.currentUser()?.role === 'employee' && !this.delegated.managesCorporate());

  constructor(
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.currentUser.set(this.authService.getCurrentUser());
  }
}
