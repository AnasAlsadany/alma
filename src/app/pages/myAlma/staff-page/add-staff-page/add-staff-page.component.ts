import { Component, ViewChild } from '@angular/core';
import { CreateStaffComponent } from "../../../../feature/myAlma/staff/create-staff/create-staff.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { CustomBtnComponent } from "../../../../shared/components/button/custom-btn/custom-btn.component";
import { RouterLink } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-add-staff-page',
  imports: [CreateStaffComponent, PageHeadComponent, CustomBtnComponent , TranslateModule],
  templateUrl: './add-staff-page.component.html',
  styleUrls: ['./add-staff-page.component.css' , '../staff-page.component.css']
})
export class AddStaffPageComponent {
  @ViewChild('createStaffForm') createStaffForm!: CreateStaffComponent;

  onSave(): void {
    this.createStaffForm.onSubmit();

  }
}
