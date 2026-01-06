import { TranslateModule } from "@ngx-translate/core";
import { NoDataComponent } from "../../../../shared/components/no-data/no-data.component";
import { PageHeadComponent } from "../../../../shared/components/page-head/page-head.component";
import { CommonModule } from "@angular/common";
import { ClientNotfoundComponent } from "../../../../shared/svg/client-notfound/client-notfound.component";
import { Component } from "@angular/core";

@Component({
  selector: 'app-client-dashboard',
  standalone: true,
  imports: [NoDataComponent, PageHeadComponent , TranslateModule , CommonModule],
  templateUrl: './client-dashboard.component.html',
  styleUrl: './client-dashboard.component.css'
})
export class ClientDashboardComponent {
  hasData = false ;
  ClientNotfoundComponent = ClientNotfoundComponent;

}
