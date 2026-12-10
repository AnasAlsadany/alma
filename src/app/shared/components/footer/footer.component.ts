import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../feature/Auth/auth.service';

@Component({
  selector: 'app-footer',
  imports: [RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    // Component initialization if needed
  }

  navigateToPrivacyPolicy(): void {
    if (this.authService.getCurrentUser()?.role === 'super_admin') {
      this.router.navigate(['/alma/privacy-policy']);
    } else if (this.authService.getCurrentUser()?.role === 'corporate_admin') {
      this.router.navigate(['/corporate/privacy-policy']);
    } else {
      this.router.navigate(['/staff/privacy-policy']);
    }
  }

  navigateToTermsOfService(): void {
    if (this.authService.getCurrentUser()?.role === 'super_admin') {
      this.router.navigate(['/alma/terms']);
    } else if (this.authService.getCurrentUser()?.role === 'corporate_admin') {
      this.router.navigate(['/corporate/terms']);
    } else {
      this.router.navigate(['/staff/terms']);
    }
  }
}
