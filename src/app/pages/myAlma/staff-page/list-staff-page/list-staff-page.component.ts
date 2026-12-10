import { Component } from '@angular/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { StaffComponent } from '../../../../feature/myAlma/staff/staff.component';
import { Router } from '@angular/router';
@Component({
  selector: 'app-list-staff-page',
  imports: [PageHeadComponent, TranslateModule, CustomBtnComponent, StaffComponent ],
  templateUrl: './list-staff-page.component.html',
  styleUrl: './list-staff-page.component.css'
})
export class ListStaffPageComponent {
  constructor(private router: Router) {}
  navigateToAddStaff(): void {
    this.router.navigate(['/alma/staff/add-staff']);
  }
}
