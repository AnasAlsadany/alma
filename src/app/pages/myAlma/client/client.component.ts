import { Component } from '@angular/core';
import { NoDataComponent } from "../../../shared/components/no-data/no-data.component";
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { ClientNotfoundComponent } from '../../../shared/svg/client-notfound/client-notfound.component';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-client',
  imports: [RouterOutlet],
  templateUrl: './client.component.html',
  styleUrl: './client.component.css'
})
export class ClientComponent {



}
