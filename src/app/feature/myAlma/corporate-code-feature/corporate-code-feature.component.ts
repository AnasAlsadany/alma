import { Component } from '@angular/core';
import { NoCorporateCodeComponent } from '../../../shared/svg/no-corporate-code/no-corporate-code.component';
import { NoDataComponent } from "../../../shared/components/no-data/no-data.component";
import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { Router, RouterLink, RouterLinkActive, RouterModule } from '@angular/router';

@Component({
  selector: 'app-corporate-code-feature',
  imports: [NoDataComponent, TranslateModule,  RouterLink , RouterLinkActive, CommonModule, PageHeadComponent, RouterModule],
  templateUrl: './corporate-code-feature.component.html',
  styleUrl: './corporate-code-feature.component.css'
})
export class CorporateCodeFeatureComponent {
  constructor(private router: Router) {}
  noCorporateData : boolean = false;
  emptySvgComponent = NoCorporateCodeComponent;
  onAddCorporateCode() {
    this.router.navigate(['/corporate/add-corporate-code']);
  }

}
