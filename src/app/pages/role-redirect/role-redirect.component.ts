import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../feature/Auth/auth.service';
import { ProfileService } from '../../feature/profile/profile.service';

@Component({
  selector: 'app-role-redirect',
  template: '<div>Redirecting to your dashboard </div>',
  standalone: true
})
export class RoleRedirectComponent implements OnInit {
  constructor(
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService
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
        this.router.navigate(['/staff']);
        break;
      default:
        this.router.navigate(['/login']);
    }
  }
}
