import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-approval-queue-feature',
  imports: [RouterOutlet],
  templateUrl: './approval-queue-feature.component.html',
  styleUrl: './approval-queue-feature.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
})
export class ApprovalQueueFeatureComponent {


}
