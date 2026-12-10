import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { StaffListComponent } from "./staff-list/staff-list.component";

@Component({
  selector: 'app-staff',
  imports: [RouterModule, StaffListComponent],
  templateUrl: './staff.component.html',
  styleUrl: './staff.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class StaffComponent {

}
