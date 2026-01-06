import { Component } from '@angular/core';
import { RoleFeatureComponent } from "../../feature/role-feature/role-feature.component";
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-role-page',
  imports: [RouterOutlet],
  templateUrl: './role-page.component.html',
  styleUrl: './role-page.component.css'
})
export class RolePageComponent {

  title = '';
  description = '';
  padge = '';
  padgeClass = '';

}
