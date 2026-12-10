import { Component } from '@angular/core';
import { ApprovalFlowFeatureComponent } from "../../../feature/corporate/approval-flow-feature/approval-flow-feature.component";
import { ApprovalQueueFeatureComponent } from '../../../feature/corporate/approval-queue-feature/approval-queue-feature.component';

@Component({
  selector: 'app-approval-queue-page',
  imports: [ ApprovalQueueFeatureComponent],
  templateUrl: './approval-queue-page.component.html',
  styleUrl: './approval-queue-page.component.css'
})
export class ApprovalQueuePageComponent {

}
