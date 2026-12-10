import { Component, ViewChild } from '@angular/core';
import { DistinationListFeatureComponent } from "../../../../feature/classification/distination-list-feature/distination-list-feature.component";

@Component({
  selector: 'app-distination',
  imports: [DistinationListFeatureComponent],
  templateUrl: './distination.component.html',
  styleUrl: './distination.component.css'
})
export class DistinationComponent {
  @ViewChild(DistinationListFeatureComponent) distinationListComponent!: DistinationListFeatureComponent;
}
