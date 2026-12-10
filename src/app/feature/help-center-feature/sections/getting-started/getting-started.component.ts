import { Component } from '@angular/core';
import { PageHeadComponent } from "shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-getting-started',
  imports: [PageHeadComponent, TranslateModule],
  templateUrl: './getting-started.component.html',
  styleUrl: './getting-started.component.css'
})
export class GettingStartedComponent {

}
