import { Component } from '@angular/core';
import { RoleListComponent } from "./role-list/role-list.component";
import { PermissionTableComponent } from "../../shared/components/tables/permission-table/permission-table.component";
import { RoleAddComponent } from "./role-add/role-add.component";

@Component({
  selector: 'app-role-feature',
  imports: [ RoleAddComponent],
  templateUrl: './role-feature.component.html',
  styleUrl: './role-feature.component.css'
})
export class RoleFeatureComponent {

}
