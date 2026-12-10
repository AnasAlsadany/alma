import { Component } from '@angular/core';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { RoleAddComponent } from "../../../feature/role-feature/role-add/role-add.component";
import { CustomBtnComponent } from "../../../shared/components/button/custom-btn/custom-btn.component";
import { Router } from '@angular/router';
import { AuthService } from '../../../feature/Auth/auth.service';
import { ProfileService } from '../../../feature/profile/profile.service';

@Component({
  selector: 'app-role-view-page',
  imports: [PageHeadComponent, TranslateModule, RoleAddComponent, CustomBtnComponent],
  templateUrl: './role-view-page.component.html',
  styleUrls: ['./role-view-page.component.css', '../role-page.component.css']
})
export class RoleViewPageComponent {
  role: any = null;
  currentUser: any;
  constructor(
    private router: Router,
    private authService: AuthService,
    private profileService: ProfileService
  ) { }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    if (!this.currentUser) {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          this.currentUser = res.user || res;
        }
      });
    }
  }

  onRoleLoaded(role: any) {
    this.role = role;
  }

  editRole() {
    const role = this.currentUser?.role;
    if (role) {
      this.thisNavigateToEdit(role);
    } else {
      this.profileService.getProfile().subscribe({
        next: (res) => {
          const fetchedRole = res.role || res.user?.role;
          if (fetchedRole) this.thisNavigateToEdit(fetchedRole);
        }
      });
    }
  }

  private thisNavigateToEdit(role: string): void {
    this.router.navigate([role === 'super_admin' ? '/alma/role/edit' : '/corporate/role/edit', this.role?.id]);
  }
}
