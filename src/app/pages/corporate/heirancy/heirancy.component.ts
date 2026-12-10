import { Component } from '@angular/core';
import { PageHeadComponent } from "../../../shared/components/page-head/page-head.component";
import { TranslateModule } from '@ngx-translate/core';
import { TreeComponent } from "../../../feature/corporate/hierarchy/tree/tree.component";

@Component({
  selector: 'app-heirancy',
  imports: [PageHeadComponent, TranslateModule, TreeComponent],
  templateUrl: './heirancy.component.html',
  styleUrl: './heirancy.component.css'
})
export class HeirancyComponent {

}
