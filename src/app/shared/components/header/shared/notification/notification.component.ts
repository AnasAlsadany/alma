import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '../../../../../feature/Auth/auth.service';
import { ProfileService } from '../../../../../feature/profile/profile.service';

@Component({
  selector: 'app-notification',
  imports: [TranslateModule],
  templateUrl: './notification.component.html',
  styleUrl: './notification.component.css',
})
export class NotificationComponent {
  private user: any;
  constructor(
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService
  ) {
    this.user = this.authService.getCurrentUser();
    if (!this.user) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.user = res.user || res;
        }
      });
    }
  }
  navigateToNotification(): void {
    if (this.user?.role === 'corporate_admin') {
      this.router.navigate(['/corporate/notification']);
    } else if (this.user?.role === 'employee') {
      this.router.navigate(['/staff/notification']);
    } else if (this.user?.role === 'super_admin') {
      this.router.navigate(['/alma/notification']);
    }
  }
}
