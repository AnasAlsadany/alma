import { Component } from '@angular/core';
import { RoleListComponent } from "../../../feature/role-feature/role-list/role-list.component";
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";
import { Router } from '@angular/router';
import { AuthService } from '../../../feature/Auth/auth.service';
import { ProfileService } from '../../../feature/profile/profile.service';

@Component({
  selector: 'app-role-list-page',
  imports: [RoleListComponent, PageHeadComponent, TranslateModule, CustomBtnComponent],
  templateUrl: './role-list-page.component.html',
  styleUrls: ['./role-list-page.component.css', '../role-page.component.css']
})
export class RoleListPageComponent {
  currentUser: any;
  constructor(
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }

  onAddRole() {
    this.currentUser = this.authService.getCurrentUser();
    if (this.currentUser && this.currentUser.role) {
      this.navigateToAddRole(this.currentUser.role);
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const role = res.role || res.user?.role;
          if (role) this.navigateToAddRole(role);
        }
      });
    }
  }

  private navigateToAddRole(role: string): void {
    this.router.navigate([role === 'super_admin' ? '/alma/role/add' : '/corporate/role/add']);
  }

}
