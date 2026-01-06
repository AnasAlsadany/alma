import { Component, OnInit, ViewChild } from '@angular/core';
import { StaffEditFeatureComponent } from "../../../../feature/myAlma/staff/staff-edit-feature/staff-edit-feature.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-staff-page',
  imports: [StaffEditFeatureComponent, CustomBtnComponent, PageHeadComponent, TranslateModule],
  templateUrl: './edit-staff-page.component.html',
  styleUrl: './edit-staff-page.component.css'
})
export class EditStaffPageComponent implements OnInit {
  @ViewChild(StaffEditFeatureComponent) staffEditFeature!: StaffEditFeatureComponent;
  staffUpdatedName: string = '';
  staffRole: string = '';
  padgeClass: string = '';

  onStaffUpdated(staff: any): void {
    this.staffUpdatedName = staff.staff_profile.first_name + ' ' + staff.staff_profile.last_name;
    this.staffRole = staff.is_active ? 'active' : 'inactive';
    this.updateBadgeStatus();
  }


  ngOnInit(): void {
    // This will be called when the component initializes
    this.updateBadgeStatus();
  }

  private updateBadgeStatus(): void {

    if (this.staffRole === 'active') {
      this.staffRole = 'ACTIVE';
      this.padgeClass = 'active';
    } else if (this.staffRole === 'inactive') {
      this.staffRole = 'INACTIVE';
      this.padgeClass = 'inactive';
    } else if (this.staffRole === 'pending') {
      this.staffRole = 'PENDING';
      this.padgeClass = 'pending';
    }
  }

  onSave(): void {
    if (this.staffEditFeature && typeof this.staffEditFeature.onSubmit === 'function') {
      this.staffEditFeature.onSubmit();
    }
    this.staffEditFeature.onSubmit();
  }
}
