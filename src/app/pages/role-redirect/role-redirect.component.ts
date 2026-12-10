import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../feature/Auth/auth.service';
import { ProfileService } from '../../feature/profile/profile.service';
import { DelegatedAccessService } from '../../feature/delegated-access/delegated-access.service';
import { readEmployeeType } from '../../feature/delegated-access/delegated-access.model';

@Component({
  selector: 'app-role-redirect',
  template: '<div>Redirecting to your dashboard </div>',
  standalone: true
})
export class RoleRedirectComponent implements OnInit {
  constructor(
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService,
    private delegatedAccess: DelegatedAccessService,
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();

    if (user?.role && this.authService.isAuthenticated()) {
      this.handleRoleRedirect(user.role);
    } else if (this.authService.isAuthenticated()) {
      // If authenticated (has token) but missing role, try to fetch it
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const role = res.role || res.user?.role;
          const employeeType = readEmployeeType(res);
          if (employeeType) {
            this.delegatedAccess.rememberEmployeeType(employeeType);
          }
          if (role) {
            this.handleRoleRedirect(role);
          } else {
            this.router.navigate(['/login']);
          }
        },
        error: () => this.router.navigate(['/login'])
      });
    } else {
      this.router.navigate(['/login']);
    }
  }

  private handleRoleRedirect(userRole: string): void {
    // Redirect based on user role
    switch (userRole) {
      case 'super_admin':
        this.router.navigate(['/alma']);
        break;
      case 'corporate_admin':
        this.router.navigate(['/corporate']);
        break;
      case 'employee':
        this.redirectEmployee();
        break;
      default:
        this.router.navigate(['/login']);
    }
  }

  private redirectEmployee(): void {
    const go = () => {
      if (this.delegatedAccess.isTmcUser() && !this.delegatedAccess.snapshot().active) {
        this.router.navigate(['/staff/select-company']);
        return;
      }
      if (this.delegatedAccess.managesCorporate()) {
        this.router.navigate(['/corporate']);
        return;
      }
      this.router.navigate(['/staff']);
    };

    if (this.authService.getCurrentUser()?.employee_type) {
      go();
      return;
    }

    this.profileService.getProfile().subscribe({
      next: (res) => {
        const employeeType = readEmployeeType(res);
        if (employeeType) {
          this.delegatedAccess.rememberEmployeeType(employeeType);
        }
        go();
      },
      error: () => this.router.navigate(['/staff']),
    });
  }
}
