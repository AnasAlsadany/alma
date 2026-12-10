import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HolidayTransferBlockView } from '../../../../../services/models/holiday-tabs.models';

@Component({
  selector: 'app-transfer-block',
  standalone: true,
  templateUrl: './transfer-block.component.html',
  styleUrl: './transfer-block.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TransferBlockComponent {
  readonly data = input.required<HolidayTransferBlockView>();
}
