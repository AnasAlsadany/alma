import { Component } from '@angular/core';
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { NoDataComponent } from "../../../../shared/components/no-data/no-data.component";
import { CommonModule } from '@angular/common';
import { ClientNotfoundComponent } from '../../../../shared/svg/client-notfound/client-notfound.component';
import { Router, RouterOutlet } from "@angular/router";
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';
import { RouterLink, RouterLinkActive } from "@angular/router";

@Component({
  selector: 'app-client-list-page',
  imports: [PageHeadComponent, TranslateModule, NoDataComponent, CommonModule, RouterOutlet, CustomBtnComponent, RouterLink, RouterLinkActive],
  templateUrl: './client-list-page.component.html',
  styleUrl: './client-list-page.component.css'
})
export class ClientListPageComponent {
  constructor(private router: Router) { }
  navigateToAddClient(): void {
    this.router.navigate(['/alma/client/add-client']);
  }
  noData = false;
  ClientNotfoundComponent = ClientNotfoundComponent;
  activeVariant: string = "'primary'";



}
