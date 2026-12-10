import { Component } from '@angular/core';
import { PageHeadComponent } from '../../../../shared/components/page-head/page-head.component';
import { TranslateModule } from '@ngx-translate/core';
import { Router } from '@angular/router';
import { ClientDetailsComponent } from '../../../../feature/myAlma/client/client-details/client-details.component';
import { CustomBtnComponent } from '../../../../shared/components/button/custom-btn/custom-btn.component';

@Component({
  selector: 'app-client-details-page',
  imports: [
    PageHeadComponent,
    TranslateModule,
    ClientDetailsComponent,
    CustomBtnComponent,
  ],
  templateUrl: './client-details-page.component.html',
  styleUrl: './client-details-page.component.css',
})
export class ClientDetailsPageComponent {
  corporateDetailsName: string = '';
  clientId: number | null = null;
  constructor(private router: Router) {}
  
  getClientId(id: number) {
    this.clientId = id;
  }
  getCorporateDetailsName(name: string) {
    this.corporateDetailsName = name;
  }

  onEdit(): void {
    this.router.navigate(['/alma/client/edit-client', this.clientId]);
  }
}
