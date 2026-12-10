import { Component } from '@angular/core';
import { GuestCorporateComponent } from "../../../../feature/corporate/guest-corporate/guest-corporate.component";
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-guest-list',
  imports: [GuestCorporateComponent, TranslateModule],
  templateUrl: './guest-list.component.html',
  styleUrl: './guest-list.component.css'
})
export class GuestListComponent {

  activeVariant: string = "'primary'";
}
